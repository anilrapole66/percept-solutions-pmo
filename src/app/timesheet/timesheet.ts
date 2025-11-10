import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../environments/enivornment';
import { AuthService } from '../services/auth-service';

interface TaskRow {
  taskId: number | null;
  typeId: number | null;
  hoursPerDay: number[];
  availableTypes?: any[];
  totalHours: number | null;
}

interface DayInfo {
  date: string;
  dayName: string;
  isWeekend: boolean;
}

interface WeekData {
  startDate: Date;
  endDate: Date;
  days: DayInfo[];
  taskRows: TaskRow[];
}

@Component({
  selector: 'app-timesheet',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './timesheet.html',
  styleUrls: ['./timesheet.css'],
})
export class Timesheet implements OnInit {
  userId!: number | null;
  selectedMonth: string = '';
  weeksList: WeekData[] = [];
  activeWeekIndex: number = 0;
  taskCatalog: any[] = [];

  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient, private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.userId = this.authService.getUserId();
    this.fetchAllTasks().then(() => {
      if (this.selectedMonth) {
        this.loadUserTimesheet(this.userId!, this.selectedMonth);
      }
    });
  }

  get activeWeek(): WeekData {
    return this.weeksList[this.activeWeekIndex];
  }

  onMonthSelected(): void {
    if (!this.selectedMonth) return;

    this.generateWeeks(this.selectedMonth);
    this.activeWeekIndex = 0;
    this.loadUserTimesheet(this.userId!, this.selectedMonth);
  }

  private generateWeeks(monthString: string): void {
    const [year, month] = monthString.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    const weeks: WeekData[] = [];
    let current = new Date(firstDay);

    while (current <= lastDay) {
      const start = new Date(current);
      const days: DayInfo[] = [];

      for (let i = 0; i < 7 && current <= lastDay; i++) {
        const dayName = current.toLocaleDateString('en-US', { weekday: 'short' });
        days.push({
          date: current.getDate().toString(),
          dayName,
          isWeekend: dayName === 'Sat' || dayName === 'Sun',
        });
        current.setDate(current.getDate() + 1);
      }

      const end = new Date(current);
      weeks.push({
        startDate: start,
        endDate: end,
        days,
        taskRows: Array(1)
          .fill(null)
          .map(() => this.createEmptyTaskRow()),
      });
    }

    this.weeksList = weeks;
  }

  private createEmptyTaskRow(): TaskRow {
    return {
      taskId: null,
      typeId: null,
      hoursPerDay: Array(7).fill(0),
      availableTypes: [],
      totalHours: null,
    };
  }

  private fetchAllTasks(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.http.get(`${this.baseUrl}/tasks/`).subscribe({
        next: (data: any) => {
          this.taskCatalog = data;
          resolve();
        },
        error: (err) => {
          console.error('Error loading task catalog:', err);
          reject(err);
        },
      });
    });
  }

  onTaskSelected(row: TaskRow): void {
    if (!row.taskId) {
      row.availableTypes = [];
      row.typeId = null;
      return;
    }

    this.http.get(`${this.baseUrl}/types/${row.taskId}/`).subscribe({
      next: (data: any) => (row.availableTypes = data),
      error: (err) => console.error('Error loading type options:', err),
    });
  }

  calculateRowTotal(row: TaskRow): number {
    return row.hoursPerDay.reduce((sum, h) => sum + (h || 0), 0);
  }

  calculateDayTotal(dayIndex: number): number {
    return this.activeWeek.taskRows.reduce((sum, r) => sum + (r.hoursPerDay[dayIndex] || 0), 0);
  }

  calculateWeekTotal(): number {
    return this.activeWeek.taskRows.reduce((sum, r) => sum + this.calculateRowTotal(r), 0);
  }

  showPreviousWeek(): void {
    if (this.activeWeekIndex > 0) this.activeWeekIndex--;
  }

  showNextWeek(): void {
    if (this.activeWeekIndex < this.weeksList.length - 1) this.activeWeekIndex++;
  }

  addNewRow(): void {
    this.activeWeek.taskRows.push(this.createEmptyTaskRow());
  }

  submitMonthlyTimesheet(): void {
    if (!this.selectedMonth) {
      alert('Please select a month before submitting.');
      return;
    }

    const payload = {
      user_id: this.userId,
      month: this.selectedMonth,
      weeks: this.weeksList.map((w) => ({
        startDate: this.toDateString(w.startDate),
        endDate: this.toDateString(w.endDate),
        taskRows: w.taskRows.map((r) => ({
          task_id: r.taskId,
          type_id: r.typeId,
          hours: r.hoursPerDay,
          total_hours: r.totalHours,
        })),
      })),
    };

    console.log('Payload →', payload);

    this.http.post(`${this.baseUrl}/timesheet_save/${this.userId}/`, payload).subscribe({
      next: (res) => {
        console.log('✅ Timesheet submitted:', res);
        alert('Timesheet submitted successfully!');
        this.router.navigate(['/employeelist']);
      },
      error: (err) => {
        console.error('❌ Timesheet submission error:', err);
        alert('Failed to submit timesheet.');
      },
    });
  }

  loadUserTimesheet(userId: number, month: string): void {
    this.http.get(`${this.baseUrl}/timesheet_get/${userId}/${this.selectedMonth}`).subscribe({
      next: (data: any) => {
        if (!data?.weeks) return;

        // Map backend -> frontend field names
        this.weeksList = data.weeks.map((week: any) => ({
          startDate: new Date(week.startDate),
          endDate: new Date(week.endDate),
          days: this.generateDays(week.startDate, week.endDate),
          taskRows: week.taskRows.map((row: any) => ({
            taskId: row.task_id, // ✅ Fix key
            typeId: row.type_id, // ✅ Fix key
            hoursPerDay: row.hours || [], // ✅ Align array
            totalHours: row.total_hours, // Optional display
            availableTypes: [], // Will load dynamically
          })),
        }));

        // ✅ Load type options dynamically per task row
        this.weeksList.forEach((week) => {
          week.taskRows.forEach((row) => {
            if (row.taskId) {
              this.http.get(`${this.baseUrl}/types/${row.taskId}/`).subscribe({
                next: (typeData: any) => {
                  row.availableTypes = typeData;
                  // Ensure the existing typeId matches
                  const found = typeData.find((t: any) => t.id === row.typeId);
                  if (!found) row.typeId = null;
                },
                error: (err) => console.error('Error loading type options:', err),
              });
            }
          });
        });

        console.log('✅ Loaded timesheet:', this.weeksList);
      },
      error: (err) => console.error('❌ Failed to fetch user timesheet:', err),
    });
  }

  private generateDays(startDate: string, endDate: string) {
    const days: any[] = [];
    let current = new Date(startDate);
    const end = new Date(endDate);

    while (current <= end) {
      const dayName = current.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({
        date: current.getDate().toString(),
        dayName,
        isWeekend: dayName === 'Sat' || dayName === 'Sun',
      });
      current.setDate(current.getDate() + 1);
    }

    return days;
  }

  private toDateString(date: Date): string {
    return new Date(date).toISOString().split('T')[0];
  }
}
