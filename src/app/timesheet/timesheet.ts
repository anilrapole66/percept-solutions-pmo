import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface Task {
  task: string;
  type: string;
  hours: number[];
}

@Component({
  selector: 'app-timesheet',
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './timesheet.html',
  styleUrl: './timesheet.css',
})
export class Timesheet {
  selectedWeek: string = '';
  days: string[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  // Dropdown options
  taskOptions: any[] = [];
  typeOptions: any[] = [];
  taskOptionId: number | null = null;

  // Default table rows
  tasks: Task[] = [
    { task: 'Development', type: 'Billable', hours: [0, 0, 0, 0, 0, 0, 0] },
    { task: 'Testing', type: 'Billable', hours: [0, 0, 0, 0, 0, 0, 0] },
    { task: 'Meetings', type: 'Non-Billable', hours: [0, 0, 0, 0, 0, 0, 0] },
  ];

  constructor(private httpclient: HttpClient) {}

  // Initialize new timesheet
  initializeTimesheet() {
    this.tasks = [
      { task: 'Development', type: 'Billable', hours: [0, 0, 0, 0, 0, 0, 0] },
      { task: 'Testing', type: 'Billable', hours: [0, 0, 0, 0, 0, 0, 0] },
      { task: 'Meetings', type: 'Non-Billable', hours: [0, 0, 0, 0, 0, 0, 0] },
    ];
  }

  loadTaskOptions() {
    this.httpclient.get('http://127.0.0.1:8000//').subscribe({
      next: (data: any) => (this.taskOptions = data),
      error: (err) => console.error('Error fetching main clients:', err),
    });
  }

  onTaskChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const taskOptionId = Number(selectElement.value);
    if (!isNaN(taskOptionId)) {
      this.taskOptionId = taskOptionId;
      this.httpclient
        .get(`http://127.0.0.1:8000/api//${this.taskOptionId}`)
        .subscribe({
          next: (data: any) => (this.typeOptions= data),
          error: (err) => console.error('Error fetching end clients:', err),
        });
    }
  }

  // Triggered when user selects a new week
  onWeekChange() {
    console.log('Selected week:', this.selectedWeek);
    if (this.selectedWeek && this.selectedWeek !== '') {
      this.initializeTimesheet();
    } else {
      this.tasks = [];
    }
  }

  // Totals
  getTaskTotal(task: Task): number {
    return task.hours.reduce((sum, val) => sum + (val || 0), 0);
  }

  getDayTotal(dayIndex: number): number {
    return this.tasks.reduce((sum, task) => sum + (task.hours[dayIndex] || 0), 0);
  }

  getGrandTotal(): number {
    return this.tasks.reduce((sum, task) => sum + this.getTaskTotal(task), 0);
  }

  addTask() {
    this.tasks.push({
      task: this.taskOptions[0],
      type: this.typeOptions[0],
      hours: [0, 0, 0, 0, 0, 0, 0],
    });
  }

  submitTimesheet() {
    if (!this.selectedWeek) {
      alert('Please select a week before submitting.');
      return;
    }

    const payload = {
      week: this.selectedWeek,
      tasks: this.tasks,
      totalHours: this.getGrandTotal(),
    };

    console.log('Submitted Timesheet:', payload);
    alert(`✅ Timesheet for week ${this.selectedWeek} submitted successfully!`);
  }
}
