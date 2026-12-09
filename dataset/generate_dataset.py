
import csv
import random
import os

random.seed(42)

event_types = [
    "Concert",
    "Sports",
    "Exhibition",
    "Festival",
    "Conference"
]

location_types = ["Indoor", "Outdoor"]
days = ["Weekday", "Weekend"]
weather_conditions = ["Sunny", "Cloudy", "Rainy"]
ticket_statuses = ["Available", "Selling Fast", "Sold Out"]

file_path = os.path.join(
    os.path.dirname(__file__),
    "event_crowd.csv"
)

with open(file_path, "w", newline="") as file:

    writer = csv.writer(file)

    writer.writerow([
        "event_type",
        "location_type",
        "day",
        "weather",
        "expected_visitors",
        "event_duration",
        "ticket_status",
        "crowd_level"
    ])

    for i in range(500):

        event = random.choice(event_types)
        location = random.choice(location_types)
        day = random.choice(days)
        weather = random.choice(weather_conditions)
        visitors = random.randint(100, 5000)
        duration = random.randint(1, 12)
        ticket = random.choice(ticket_statuses)

        score = visitors

        if event in ["Concert", "Festival"]:
            score += 400
        elif event == "Sports":
            score += 200

        if day == "Weekend":
            score += 300

        if location == "Outdoor" and weather == "Rainy":
            score -= 250

        if ticket == "Sold Out":
            score += 500
        elif ticket == "Selling Fast":
            score += 250

        if duration >= 6:
            score += 100

        if score < 1500:
            crowd = "LOW"
        elif score < 3000:
            crowd = "MEDIUM"
        else:
            crowd = "HIGH"

        writer.writerow([
            event,
            location,
            day,
            weather,
            visitors,
            duration,
            ticket,
            crowd
        ])

print("Dataset created successfully!")
print("Total records: 500")
