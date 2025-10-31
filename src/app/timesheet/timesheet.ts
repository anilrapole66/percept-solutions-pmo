import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { environment } from '../environments/enivornment';
import { AuthService } from '../services/auth-service';

interface Task {
  task: number | null;
  type: number | null;
  hours: number[];
  typeOptions?: any[];
}

interface Day {
  date: string;
  dayName: string;
  isWeekend: boolean;
}

interface Week {
  startDate: Date;
  endDate: Date;
  days: Day[];
  tasks: Task[]; // ✅ Added: store tasks for each week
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
  weeks: Week[] = [];
  currentWeekIndex: number = 0;

  taskOptions: any[] = [];
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit(): void {
    this.userId = this.authService.getUserId();
    this.loadTaskOptions();
  }

  get currentWeek(): Week {
    return this.weeks[this.currentWeekIndex];
  }

  onMonthChange() {
    if (this.selectedMonth) {
      this.generateWeeksForMonth(this.selectedMonth);
      this.currentWeekIndex = 0;
      // Try to fetch user’s existing timesheet
      this.getTimesheetByUser(1); // ✅ Replace 1 with logged-in user ID
    }
  }

  generateWeeksForMonth(monthStr: string) {
    const [year, month] = monthStr.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    const weeks: Week[] = [];
    let current = new Date(firstDay);

    while (current <= lastDay) {
      const start = new Date(current);
      const end = new Date(current);
      end.setDate(start.getDate() + 6);

      const days: Day[] = [];
      for (let i = 0; i < 7 && current <= lastDay; i++) {
        const dayName = current.toLocaleDateString('en-US', { weekday: 'short' });
        const isWeekend = dayName === 'Sat' || dayName === 'Sun';
        days.push({
          date: current.getDate().toString(),
          dayName,
          isWeekend,
        });
        current.setDate(current.getDate() + 1);
      }

      // ✅ Initialize tasks per week
      weeks.push({
        startDate: start,
        endDate: end,
        days,
        tasks: [
          { task: null, type: null, hours: Array(7).fill(0), typeOptions: [] },
          { task: null, type: null, hours: Array(7).fill(0), typeOptions: [] },
          { task: null, type: null, hours: Array(7).fill(0), typeOptions: [] },
        ],
      });
    }

    this.weeks = weeks;
  }

  loadTaskOptions() {
    this.http.get(`${this.baseUrl}/tasks/`).subscribe({
      next: (data: any) => (this.taskOptions = data),
      error: (err) => console.error('Error fetching tasks:', err),
    });
  }

  onTaskChange(taskRow: Task) {
    if (taskRow.task) {
      this.http.get(`${this.baseUrl}/types/${taskRow.task}/`).subscribe({
        next: (data: any) => (taskRow.typeOptions = data),
        error: (err) => console.error('Error fetching types:', err),
      });
    } else {
      taskRow.typeOptions = [];
      taskRow.type = null;
    }
  }

  // ✅ Helper getters to compute totals for current week
  getTaskTotal(task: Task): number {
    return task.hours.reduce((sum, val) => sum + (val || 0), 0);
  }

  getDayTotal(dayIndex: number): number {
    return this.currentWeek.tasks.reduce((sum, task) => sum + (task.hours[dayIndex] || 0), 0);
  }

  getGrandTotal(): number {
    return this.currentWeek.tasks.reduce((sum, task) => sum + this.getTaskTotal(task), 0);
  }

  prevWeek() {
    if (this.currentWeekIndex > 0) {
      this.currentWeekIndex--;
    }
  }

  nextWeek() {
    if (this.currentWeekIndex < this.weeks.length - 1) {
      this.currentWeekIndex++;
    }
  }

  addTask() {
    this.currentWeek.tasks.push({
      task: null,
      type: null,
      hours: Array(7).fill(0),
      typeOptions: [],
    });
  }

  // ✅ Create or Update timesheet to backend
  submitTimesheet() {
    if (!this.selectedMonth) {
      alert('Please select a month before submitting.');
      return;
    }

    const payload = {
      user_id: this.userId, // logged-in user ID
      month: this.selectedMonth,
      weeks: this.weeks.map((w) => ({
        startDate: this.formatDate(w.startDate),
        endDate: this.formatDate(w.endDate),
        tasks: w.tasks.map((t) => ({
          task: t.task,
          type: t.type,
          hours: t.hours,
        })),
      })),
    };
    this.http.post(`${this.baseUrl}/timesheet_save/${this.userId}/`, payload).subscribe({
      next: (res) => {
        console.log('✅ Timesheet saved:', res);
        alert('Timesheet submitted successfully!');
      },
      error: (err) => {
        console.error('❌ Error submitting timesheet:', err);
        alert('Error submitting timesheet.');
      },
    });
  }

  private formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    // Format as YYYY-MM-DD (no time)
    return d.toISOString().split('T')[0];
  }

  // ✅ Fetch user’s timesheet from backend
  getTimesheetByUser(userId: number) {
    this.http.get(`${this.baseUrl}/timesheet/${userId}/`).subscribe({
      next: (data: any) => {
        if (data && data.weeks) {
          // Restore data into week objects
          this.weeks.forEach((week, i) => {
            if (data.weeks[i]) {
              week.tasks = data.weeks[i].tasks.map((t: any) => ({
                task: t.task,
                type: t.type,
                hours: t.hours,
                typeOptions: [],
              }));
            }
          });
        }
      },
      error: (err) => console.error('Error fetching user timesheet:', err),
    });
  }
}
