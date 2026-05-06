import re

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from database import Base, SessionLocal, engine, get_db
from models import CheckIn, Court, Game, GamePlayer, PointsLedger, SkillLog, User
from points_config import (
    CONFIRMED_WIN_POINTS,
    RUN_PARTICIPATION_POINTS,
    streak_bonus_for_count,
    training_points_for_minutes,
)
from schemas import (
    CheckInRead,
    CourtCreate,
    CourtRead,
    GameCreate,
    GameRead,
    LeaderboardEntry,
    PointsLedgerRead,
    PointsSummary,
    ProfileRead,
    SkillLogCreate,
    SkillLogRead,
    SkillSummaryItem,
    WinnerReport,
)
from seed import DEMO_USER_ID, seed_data


app = FastAPI(title="Own The Court API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_data(db)
        backfill_points(db)


def court_to_schema(db: Session, court: Court) -> CourtRead:
    active_count = db.scalar(
        select(func.count(CheckIn.id)).where(
            CheckIn.court_id == court.id,
            CheckIn.active.is_(True),
        )
    )
    return CourtRead.model_validate(court).model_copy(
        update={"active_checkins_count": active_count or 0}
    )


def game_to_schema(game: Game) -> GameRead:
    return GameRead(
        id=game.id,
        court_id=game.court_id,
        title=game.title,
        game_type=game.game_type,
        status=game.status,
        scheduled_time=game.scheduled_time,
        winner_name=game.winner_name,
        court_name=game.court.name,
        players=game.players,
    )


def add_points_once(
    db: Session,
    user_id: str,
    event_type: str,
    points: int,
    description: str,
    related_id: str,
) -> PointsLedger | None:
    existing = db.scalars(
        select(PointsLedger).where(
            PointsLedger.user_id == user_id,
            PointsLedger.event_type == event_type,
            PointsLedger.related_id == related_id,
        )
    ).first()
    if existing or points <= 0:
        return None

    entry = PointsLedger(
        user_id=user_id,
        event_type=event_type,
        points=points,
        description=description,
        related_id=related_id,
    )
    db.add(entry)
    return entry


def award_training_points(db: Session, log: SkillLog) -> None:
    points = training_points_for_minutes(log.minutes)
    add_points_once(
        db,
        user_id=log.user_id,
        event_type="training_log",
        points=points,
        description=f"{log.minutes} minutes logged for {log.skill_category}",
        related_id=f"skill_log:{log.id}",
    )


def award_participation_points(db: Session, user_id: str, game: Game) -> None:
    add_points_once(
        db,
        user_id=user_id,
        event_type="run_participation",
        points=RUN_PARTICIPATION_POINTS,
        description=f"Joined run: {game.title}",
        related_id=f"game:{game.id}",
    )


def award_win_points(db: Session, user: User, game: Game) -> None:
    add_points_once(
        db,
        user_id=user.id,
        event_type="confirmed_win",
        points=CONFIRMED_WIN_POINTS,
        description=f"Confirmed win: {game.title}",
        related_id=f"game:{game.id}",
    )
    streak_count = win_streak_ending_at_game(db, user, game)
    bonus = streak_bonus_for_count(streak_count)
    if bonus:
        add_points_once(
            db,
            user_id=user.id,
            event_type="streak_bonus",
            points=bonus,
            description=f"{streak_count}-win streak bonus",
            related_id=f"game:{game.id}",
        )


def find_or_create_winner_user(db: Session, winner_name: str) -> User:
    cleaned_name = winner_name.strip()
    if not cleaned_name:
        raise HTTPException(status_code=400, detail="Winner name is required")

    users = db.scalars(select(User)).all()
    for user in users:
        if cleaned_name.lower() in {user.name.lower(), user.handle.lower()}:
            return user

    user_id = slugify_user_id(cleaned_name)
    existing_user = db.get(User, user_id)
    if existing_user:
        return existing_user

    user = User(id=user_id, name=cleaned_name, handle=f"@{user_id}")
    db.add(user)
    db.flush()
    return user


def slugify_user_id(name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_") or "player"
    return base[:40]


def ensure_game_player(db: Session, game: Game, user: User) -> None:
    already_joined = any(player.user_id == user.id for player in game.players)
    if already_joined:
        return
    db.add(GamePlayer(game_id=game.id, user_id=user.id, player_name=user.name))
    db.flush()


def user_completed_games(db: Session, user: User) -> list[Game]:
    games = db.scalars(
        select(Game)
        .options(selectinload(Game.players))
        .where(Game.status == "completed")
        .order_by(Game.scheduled_time.asc(), Game.id.asc())
    ).all()
    return [
        game
        for game in games
        if game.winner_name == user.name or any(player.user_id == user.id for player in game.players)
    ]


def compute_streaks(db: Session, user: User) -> tuple[int, int]:
    current = 0
    longest = 0
    for game in user_completed_games(db, user):
        if game.winner_name == user.name:
            current += 1
            longest = max(longest, current)
        else:
            current = 0
    return current, longest


def win_streak_ending_at_game(db: Session, user: User, target_game: Game) -> int:
    streak = 0
    for game in user_completed_games(db, user):
        if game.scheduled_time > target_game.scheduled_time or (
            game.scheduled_time == target_game.scheduled_time and game.id > target_game.id
        ):
            break
        if game.winner_name == user.name:
            streak += 1
        else:
            streak = 0
    return streak


def points_breakdown(db: Session, user_id: str) -> dict[str, int]:
    rows = db.execute(
        select(PointsLedger.event_type, func.sum(PointsLedger.points))
        .where(PointsLedger.user_id == user_id)
        .group_by(PointsLedger.event_type)
    ).all()
    totals = {row[0]: row[1] or 0 for row in rows}
    return {
        "training_log": totals.get("training_log", 0),
        "run_participation": totals.get("run_participation", 0),
        "confirmed_win": totals.get("confirmed_win", 0),
        "streak_bonus": totals.get("streak_bonus", 0),
    }


def build_points_summary(db: Session, user: User) -> PointsSummary:
    breakdown = points_breakdown(db, user.id)
    total_points = sum(breakdown.values())
    skill_minutes = db.scalar(
        select(func.sum(SkillLog.minutes)).where(SkillLog.user_id == user.id)
    ) or 0
    runs_played = db.scalar(
        select(func.count(func.distinct(GamePlayer.game_id))).where(GamePlayer.user_id == user.id)
    ) or 0
    wins = db.scalar(select(func.count(Game.id)).where(Game.winner_name == user.name)) or 0
    current_streak, longest_streak = compute_streaks(db, user)
    return PointsSummary(
        user_id=user.id,
        name=user.name,
        handle=user.handle,
        total_points=total_points,
        training_hours=round(skill_minutes / 60, 2),
        runs_played=runs_played,
        wins=wins,
        current_win_streak=current_streak,
        longest_win_streak=longest_streak,
        points_breakdown=breakdown,
    )


def backfill_points(db: Session) -> None:
    for log in db.scalars(select(SkillLog)).all():
        award_training_points(db, log)

    games = db.scalars(select(Game).options(selectinload(Game.players))).all()
    for game in games:
        for player in game.players:
            award_participation_points(db, player.user_id, game)
        if game.status == "completed" and game.winner_name:
            winner = find_or_create_winner_user(db, game.winner_name)
            ensure_game_player(db, game, winner)
            award_win_points(db, winner, game)
    db.commit()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/courts", response_model=list[CourtRead])
def list_courts(db: Session = Depends(get_db)) -> list[CourtRead]:
    courts = db.scalars(select(Court).order_by(Court.name)).all()
    return [court_to_schema(db, court) for court in courts]


@app.post("/courts", response_model=CourtRead, status_code=status.HTTP_201_CREATED)
def create_court(payload: CourtCreate, db: Session = Depends(get_db)) -> CourtRead:
    if payload.indoor_outdoor not in {"Indoor", "Outdoor"}:
        raise HTTPException(status_code=400, detail="Court type must be Indoor or Outdoor")

    court = Court(**payload.model_dump())
    db.add(court)
    db.commit()
    db.refresh(court)
    return court_to_schema(db, court)


@app.get("/courts/{court_id}", response_model=CourtRead)
def get_court(court_id: int, db: Session = Depends(get_db)) -> CourtRead:
    court = db.get(Court, court_id)
    if not court:
        raise HTTPException(status_code=404, detail="Court not found")
    return court_to_schema(db, court)


@app.post("/courts/{court_id}/checkins", response_model=CheckInRead, status_code=status.HTTP_201_CREATED)
def check_in(court_id: int, db: Session = Depends(get_db)) -> CheckIn:
    if not db.get(Court, court_id):
        raise HTTPException(status_code=404, detail="Court not found")
    checkin = CheckIn(court_id=court_id, user_id=DEMO_USER_ID)
    db.add(checkin)
    db.commit()
    db.refresh(checkin)
    return checkin


@app.get("/checkins/active", response_model=list[CheckInRead])
def active_checkins(db: Session = Depends(get_db)) -> list[CheckIn]:
    return db.scalars(
        select(CheckIn)
        .where(CheckIn.active.is_(True))
        .order_by(CheckIn.checked_in_at.desc())
    ).all()


@app.get("/skills/logs", response_model=list[SkillLogRead])
def skill_logs(db: Session = Depends(get_db)) -> list[SkillLog]:
    return db.scalars(
        select(SkillLog)
        .where(SkillLog.user_id == DEMO_USER_ID)
        .order_by(SkillLog.date.desc(), SkillLog.created_at.desc())
    ).all()


@app.post("/skills/logs", response_model=SkillLogRead, status_code=status.HTTP_201_CREATED)
def create_skill_log(payload: SkillLogCreate, db: Session = Depends(get_db)) -> SkillLog:
    log = SkillLog(user_id=DEMO_USER_ID, **payload.model_dump())
    db.add(log)
    db.flush()
    award_training_points(db, log)
    db.commit()
    db.refresh(log)
    return log


@app.get("/skills/summary", response_model=list[SkillSummaryItem])
def skill_summary(db: Session = Depends(get_db)) -> list[SkillSummaryItem]:
    rows = db.execute(
        select(
            SkillLog.skill_category,
            func.sum(SkillLog.minutes),
            func.count(SkillLog.id),
        )
        .where(SkillLog.user_id == DEMO_USER_ID)
        .group_by(SkillLog.skill_category)
        .order_by(SkillLog.skill_category)
    ).all()
    return [
        SkillSummaryItem(
            skill_category=row[0],
            total_minutes=row[1] or 0,
            log_count=row[2] or 0,
        )
        for row in rows
    ]


@app.get("/games", response_model=list[GameRead])
def list_games(db: Session = Depends(get_db)) -> list[GameRead]:
    games = db.scalars(
        select(Game)
        .options(selectinload(Game.court), selectinload(Game.players))
        .order_by(Game.scheduled_time.desc())
    ).all()
    return [game_to_schema(game) for game in games]


@app.post("/games", response_model=GameRead, status_code=status.HTTP_201_CREATED)
def create_game(payload: GameCreate, db: Session = Depends(get_db)) -> GameRead:
    court = db.get(Court, payload.court_id)
    if not court:
        raise HTTPException(status_code=404, detail="Court not found")
    if payload.game_type not in {"pickup", "1v1", "2v2", "3v3", "5v5"}:
        raise HTTPException(status_code=400, detail="Unsupported game type")

    game = Game(
        court_id=payload.court_id,
        title=payload.title,
        game_type=payload.game_type,
        status="open",
        scheduled_time=payload.scheduled_time,
        created_by_user_id=DEMO_USER_ID,
    )
    db.add(game)
    db.flush()
    db.add(GamePlayer(game_id=game.id, user_id=DEMO_USER_ID, player_name="Demo Hooper"))
    award_participation_points(db, DEMO_USER_ID, game)
    db.commit()
    db.refresh(game)
    db.refresh(court)
    game = db.scalars(
        select(Game)
        .where(Game.id == game.id)
        .options(selectinload(Game.court), selectinload(Game.players))
    ).one()
    return game_to_schema(game)


@app.post("/games/{game_id}/join", response_model=GameRead)
def join_game(game_id: int, db: Session = Depends(get_db)) -> GameRead:
    game = db.scalars(
        select(Game)
        .where(Game.id == game_id)
        .options(selectinload(Game.court), selectinload(Game.players))
    ).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    if game.status == "completed":
        raise HTTPException(status_code=400, detail="Completed games cannot be joined")

    already_joined = any(player.user_id == DEMO_USER_ID for player in game.players)
    if not already_joined:
        db.add(GamePlayer(game_id=game.id, user_id=DEMO_USER_ID, player_name="Demo Hooper"))
        if game.status == "open":
            game.status = "active"
    award_participation_points(db, DEMO_USER_ID, game)
    db.commit()

    game = db.scalars(
        select(Game)
        .where(Game.id == game_id)
        .options(selectinload(Game.court), selectinload(Game.players))
    ).one()
    return game_to_schema(game)


@app.post("/games/{game_id}/report-winner", response_model=GameRead)
def report_winner(game_id: int, payload: WinnerReport, db: Session = Depends(get_db)) -> GameRead:
    game = db.scalars(
        select(Game)
        .where(Game.id == game_id)
        .options(selectinload(Game.court), selectinload(Game.players))
    ).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    winner = find_or_create_winner_user(db, payload.winner_name)
    ensure_game_player(db, game, winner)
    award_participation_points(db, winner.id, game)
    game.winner_name = winner.name
    game.status = "completed"
    db.flush()
    award_win_points(db, winner, game)
    db.commit()
    db.refresh(game)
    return game_to_schema(game)


@app.get("/leaderboard", response_model=list[LeaderboardEntry])
def leaderboard(db: Session = Depends(get_db)) -> list[LeaderboardEntry]:
    summaries = [build_points_summary(db, user) for user in db.scalars(select(User)).all()]
    ranked = sorted(summaries, key=lambda item: item.total_points, reverse=True)
    return [
        LeaderboardEntry(
            rank=index + 1,
            user_id=summary.user_id,
            name=summary.name,
            handle=summary.handle,
            total_points=summary.total_points,
            wins=summary.wins,
            runs_played=summary.runs_played,
            current_win_streak=summary.current_win_streak,
            longest_win_streak=summary.longest_win_streak,
        )
        for index, summary in enumerate(ranked)
    ]


@app.get("/profile/demo_user", response_model=ProfileRead)
def demo_profile(db: Session = Depends(get_db)) -> ProfileRead:
    user = db.get(User, DEMO_USER_ID)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    skill_minutes = db.scalar(
        select(func.sum(SkillLog.minutes)).where(SkillLog.user_id == DEMO_USER_ID)
    ) or 0
    checkins = db.scalar(
        select(func.count(CheckIn.id)).where(CheckIn.user_id == DEMO_USER_ID)
    ) or 0
    summary = build_points_summary(db, user)
    return ProfileRead(
        id=user.id,
        name=user.name,
        handle=user.handle,
        skill_minutes=skill_minutes,
        checkins=checkins,
        wins=summary.wins,
        total_points=summary.total_points,
        training_hours=summary.training_hours,
        runs_played=summary.runs_played,
        current_win_streak=summary.current_win_streak,
        longest_win_streak=summary.longest_win_streak,
        points_breakdown=summary.points_breakdown,
    )


@app.get("/points/ledger", response_model=list[PointsLedgerRead])
def points_ledger(
    user_id: str = Query(default=DEMO_USER_ID),
    db: Session = Depends(get_db),
) -> list[PointsLedger]:
    if not db.get(User, user_id):
        raise HTTPException(status_code=404, detail="User not found")
    return db.scalars(
        select(PointsLedger)
        .where(PointsLedger.user_id == user_id)
        .order_by(PointsLedger.created_at.desc(), PointsLedger.id.desc())
    ).all()


@app.get("/points/summary/{user_id}", response_model=PointsSummary)
def points_summary(user_id: str, db: Session = Depends(get_db)) -> PointsSummary:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return build_points_summary(db, user)
