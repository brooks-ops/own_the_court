from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    handle: str


class CourtCreate(BaseModel):
    name: str
    address: str
    city: str
    sport_type: str = "Basketball"
    indoor_outdoor: str
    lights_available: bool
    surface_type: str
    hours: str
    notes: str
    latitude: str
    longitude: str


class CourtRead(CourtCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    active_checkins_count: int = 0


class CheckInRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    court_id: int
    user_id: str
    checked_in_at: datetime
    active: bool


class SkillLogCreate(BaseModel):
    skill_category: str
    drill_name: str
    minutes: int = Field(gt=0, le=480)
    notes: str = ""
    date: date


class SkillLogRead(SkillLogCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: str
    created_at: datetime


class SkillSummaryItem(BaseModel):
    skill_category: str
    total_minutes: int
    log_count: int


class GamePlayerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    player_name: str
    joined_at: datetime


class GameCreate(BaseModel):
    court_id: int
    title: str
    game_type: str
    scheduled_time: datetime


class WinnerReport(BaseModel):
    winner_name: str


class GameRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    court_id: int
    title: str
    game_type: str
    status: str
    scheduled_time: datetime
    winner_name: str | None
    court_name: str
    players: list[GamePlayerRead] = []


class LeaderboardEntry(BaseModel):
    rank: int
    user_id: str
    name: str
    handle: str
    total_points: int
    wins: int
    runs_played: int
    current_win_streak: int
    longest_win_streak: int


class ProfileRead(UserRead):
    skill_minutes: int
    checkins: int
    wins: int
    total_points: int
    training_hours: float
    runs_played: int
    current_win_streak: int
    longest_win_streak: int
    points_breakdown: dict[str, int]


class PointsLedgerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: str
    event_type: str
    points: int
    description: str
    related_id: str
    created_at: datetime


class PointsSummary(BaseModel):
    user_id: str
    name: str
    handle: str
    total_points: int
    training_hours: float
    runs_played: int
    wins: int
    current_win_streak: int
    longest_win_streak: int
    points_breakdown: dict[str, int]
