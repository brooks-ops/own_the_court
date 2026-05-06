from datetime import date, datetime, timedelta

from sqlalchemy.orm import Session

from models import CheckIn, Court, Game, GamePlayer, SkillLog, User


DEMO_USER_ID = "demo_user"


def seed_data(db: Session) -> None:
    if db.get(User, DEMO_USER_ID):
        return

    demo_user = User(id=DEMO_USER_ID, name="Demo Hooper", handle="@demohooper")
    db.add(demo_user)

    courts = [
        Court(
            name="Rucker Park",
            address="280 W 155th St",
            city="New York",
            sport_type="Basketball",
            indoor_outdoor="Outdoor",
            lights_available=True,
            surface_type="Asphalt",
            hours="6:00 AM - 10:00 PM",
            notes="Legendary outdoor run. Bring game, not excuses.",
            latitude="40.8293",
            longitude="-73.9367",
        ),
        Court(
            name="Venice Beach Courts",
            address="1800 Ocean Front Walk",
            city="Los Angeles",
            sport_type="Basketball",
            indoor_outdoor="Outdoor",
            lights_available=False,
            surface_type="Concrete",
            hours="Sunrise - Sunset",
            notes="Fast games near the boardwalk with steady weekend traffic.",
            latitude="33.9850",
            longitude="-118.4695",
        ),
        Court(
            name="West Loop Rec Center",
            address="1224 W Madison St",
            city="Chicago",
            sport_type="Basketball",
            indoor_outdoor="Indoor",
            lights_available=True,
            surface_type="Hardwood",
            hours="8:00 AM - 9:00 PM",
            notes="Clean indoor court with evening pickup runs.",
            latitude="41.8818",
            longitude="-87.6578",
        ),
    ]
    db.add_all(courts)
    db.flush()

    db.add_all(
        [
            CheckIn(court_id=courts[0].id, user_id=DEMO_USER_ID),
            CheckIn(court_id=courts[0].id, user_id=DEMO_USER_ID),
            CheckIn(court_id=courts[2].id, user_id=DEMO_USER_ID),
            SkillLog(
                user_id=DEMO_USER_ID,
                skill_category="Shooting",
                drill_name="Corner threes and free throws",
                minutes=35,
                notes="Shot until makes felt automatic.",
                date=date.today(),
            ),
            SkillLog(
                user_id=DEMO_USER_ID,
                skill_category="Ball Handling",
                drill_name="Two-ball control series",
                minutes=20,
                notes="Kept the eyes up on every rep.",
                date=date.today() - timedelta(days=1),
            ),
            SkillLog(
                user_id=DEMO_USER_ID,
                skill_category="Conditioning",
                drill_name="Suicides and closeout sprints",
                minutes=25,
                notes="Finished with five full-court pushes.",
                date=date.today() - timedelta(days=2),
            ),
        ]
    )

    games = [
        Game(
            court_id=courts[0].id,
            title="Evening king run",
            game_type="3v3",
            status="open",
            scheduled_time=datetime.utcnow() + timedelta(hours=5),
            created_by_user_id=DEMO_USER_ID,
        ),
        Game(
            court_id=courts[2].id,
            title="Lunch break 5s",
            game_type="5v5",
            status="open",
            scheduled_time=datetime.utcnow() + timedelta(hours=26),
            created_by_user_id=DEMO_USER_ID,
        ),
        Game(
            court_id=courts[1].id,
            title="Beachside 1v1 ladder",
            game_type="1v1",
            status="completed",
            scheduled_time=datetime.utcnow() - timedelta(days=1),
            winner_name="Demo Hooper",
            created_by_user_id=DEMO_USER_ID,
        ),
    ]
    db.add_all(games)
    db.flush()

    db.add_all(
        [
            GamePlayer(game_id=games[0].id, user_id=DEMO_USER_ID, player_name="Demo Hooper"),
            GamePlayer(game_id=games[1].id, user_id=DEMO_USER_ID, player_name="Demo Hooper"),
            GamePlayer(game_id=games[2].id, user_id=DEMO_USER_ID, player_name="Demo Hooper"),
        ]
    )
    db.commit()
