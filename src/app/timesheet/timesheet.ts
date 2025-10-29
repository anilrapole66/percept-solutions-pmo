import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { environment } from '../environments/enivornment';
 
interface Task {
  task: string;
  type: string;
  hours: number[];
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
}
 
@Component({
  selector: 'app-timesheet',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './timesheet.html',
  styleUrls: ['./timesheet.css'],
})
export class Timesheet implements OnInit{
  selectedMonth: string = '';
  weeks: Week[] = [];
  currentWeekIndex: number = 0;
 
  // Dropdown options
  taskOptions:any[] = [];
  typeOptions:any[] = [];
  taskOptionId: number |null = null;
 
  currentTasks: Task[] = [];
  private baseUrl = environment.apiBaseUrl;
  
 
  constructor(private http: HttpClient) {}
  ngOnInit(): void {
    this.loadTaskOptions();
  }
 
  get currentWeek(): Week {
    return this.weeks[this.currentWeekIndex];
  }
 
  onMonthChange() {
    if (this.selectedMonth) {
      this.generateWeeksForMonth(this.selectedMonth);
      this.currentWeekIndex = 0;
      this.initializeTimesheet();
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
 
      weeks.push({ startDate: start, endDate: end, days });
    }
 
    this.weeks = weeks;
  }
 
  initializeTimesheet() {
    this.currentTasks = [
      { task: 'Development', type: 'Billable', hours: Array(7).fill(0) },
      { task: 'Testing', type: 'Billable', hours: Array(7).fill(0) },
      { task: 'Meetings', type: 'Non-Billable', hours: Array(7).fill(0) },
    ];
  }

  loadTaskOptions() {
    this.http.get(`${this.baseUrl}/tasks/`).subscribe({
      next: (data: any) => (this.taskOptions = data),
      error: (err) => console.error('Error fetching tasks:', err),
    });
  }

  onTaskChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const taskOptionId = Number(selectElement.value);
    if (!isNaN(taskOptionId)) {
      this.taskOptionId = taskOptionId;
      this.http
        .get(`${this.baseUrl}/types/${this.taskOptionId}`)
        .subscribe({
          next: (data: any) => (this.typeOptions= data),
          error: (err) => console.error('Error fetching types:', err),
        });
    }
  }
 
  getTaskTotal(task: Task): number {
    return task.hours.reduce((sum, val) => sum + (val || 0), 0);
  }
 
  getDayTotal(dayIndex: number): number {
    return this.currentTasks.reduce((sum, task) => sum + (task.hours[dayIndex] || 0), 0);
  }
 
  getGrandTotal(): number {
    return this.currentTasks.reduce((sum, task) => sum + this.getTaskTotal(task), 0);
  }
 
  prevWeek() {
    if (this.currentWeekIndex > 0) {
      this.currentWeekIndex--;
      this.initializeTimesheet();
    }
  }
 
  nextWeek() {
    if (this.currentWeekIndex < this.weeks.length - 1) {
      this.currentWeekIndex++;
      this.initializeTimesheet();
    }
  }
 
  addTask() {
    this.currentTasks.push({
      task: this.taskOptions[0].id,
      type: this.typeOptions[0].id,
      hours: Array(7).fill(0),
    });
  }
 
  submitTimesheet() {
    if (!this.selectedMonth) {
      alert('Please select a month before submitting.');
      return;
    }
 
    const payload = {
      month: this.selectedMonth,
      weeks: this.weeks,
      tasks: this.currentTasks,
      totalHours: this.getGrandTotal(),
    };
 
    console.log('✅ Submitted Timesheet:', payload);
    alert(`✅ Timesheet for ${this.selectedMonth} submitted successfully!`);
  }
}