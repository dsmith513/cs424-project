"""Reproduce the report's cross-trip calculations from the explorer's source CSVs."""

from collections import Counter, defaultdict
from datetime import date, timedelta
from statistics import median

from build_data import read_rows


def exit_concentration(trips, exits_by_trip):
    palatine_counts = []
    leads = ties = all_exits = 0
    for trip in trips:
        counts = exits_by_trip[trip["observation_id"]]
        palatine = counts["Palatine"]
        largest_other = max(count for station, count in counts.items() if station != "Palatine")
        leads += palatine > largest_other
        ties += palatine == largest_other
        palatine_counts.append(palatine)
        all_exits += sum(counts.values())
    total = sum(palatine_counts)
    print(f"  Palatine exits: median {median(palatine_counts):g}, {leads} sole leads, {ties} ties, "
          f"{total}/{all_exits} observed exits ({100 * total / all_exits:.1f}%)")


def arrival_comparison(trips):
    first_peaks = Counter(t["peak_at_stop"] for t in trips)
    gaps = [int(t["peak_passengers"]) - int(t["segment_end_passengers"]) for t in trips]
    print(f"  First peak locations: {dict(first_peaks)}")
    print(f"  Peak minus arrival: median {median(gaps):g}, range {min(gaps)} to {max(gaps)}, "
          f"{gaps.count(0)} arrivals tied the peak")


def main():
    by_train = defaultdict(list)
    by_week = defaultdict(lambda: defaultdict(list))
    for trip in read_rows("trip-summary.csv"):
        train = trip["train_number"]
        day = date.fromisoformat(trip["date"])
        monday = day - timedelta(days=day.weekday())
        by_train[train].append(trip)
        by_week[monday][train].append(trip)

    exits_by_trip = defaultdict(dict)
    for stop in read_rows("passenger-stops.csv"):
        if stop["exits"] != "":
            exits_by_trip[stop["observation_id"]][stop["stop_name"]] = int(stop["exits"])

    for train, trips in sorted(by_train.items()):
        boardings = median(int(t["total_boardings"]) for t in trips)
        peak = median(int(t["peak_passengers"]) for t in trips)
        print(f"Train {train}: {len(trips)} trips, median boardings {boardings:g}, median peak {peak:g}")
        if trips[0]["direction"] == "Outbound":
            exit_concentration(trips, exits_by_trip)
        else:
            arrival_comparison(trips)
        weekdays = defaultdict(list)
        for trip in trips:
            weekdays[trip["day_of_week"]].append(int(trip["peak_passengers"]))
        for weekday, peaks in weekdays.items():
            print(f"  {weekday}: {sorted(peaks)}, median {median(peaks):g}, range {max(peaks)-min(peaks)}")

    print("Within-week differences (express minus non-express):")
    for monday, groups in sorted(by_week.items()):
        for express, other in [("640", "638"), ("655", "627")]:
            differences = []
            for field in ("peak_passengers", "total_boardings"):
                medians = [median(int(t[field]) for t in groups[train]) for train in (express, other)]
                differences.append(medians[0] - medians[1])
            print(f"  {monday} {express} minus {other}: peak {differences[0]:+g}, boardings {differences[1]:+g}")


if __name__ == "__main__":
    main()
