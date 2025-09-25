from datetime import datetime, timedelta


start_date = datetime(2014, 6, 1)
            # End date: October 20, 2024
end_date = datetime(2024, 10, 20)
# 60-day interval
delta = timedelta(days=60)
current_start = start_date

while current_start <= end_date:
    current_end = min(current_start + delta, end_date)
    month1 = str(current_start.month).zfill(2)
    day1 = str(current_start.day).zfill(2)
    year1 = str(current_start.year)

    month2 = str(current_end.month).zfill(2)
    day2 = str(current_end.day).zfill(2)
    year2 = str(current_end.year)
    print("start: " + year1 + month1 + day1 )
    print("end: " + year2 + month2 + day2)
    current_start = current_end + timedelta(days=1)



