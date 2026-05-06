TRAINING_POINTS_PER_HOUR = 10
RUN_PARTICIPATION_POINTS = 15
CONFIRMED_WIN_POINTS = 25

STREAK_BONUS_POINTS = {
    2: 10,
    3: 20,
    4: 30,
}
STREAK_BONUS_5_PLUS = 50


def training_points_for_minutes(minutes: int) -> int:
    return (minutes * TRAINING_POINTS_PER_HOUR) // 60


def streak_bonus_for_count(streak_count: int) -> int:
    if streak_count >= 5:
        return STREAK_BONUS_5_PLUS
    return STREAK_BONUS_POINTS.get(streak_count, 0)
