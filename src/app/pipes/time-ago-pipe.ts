import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeAgo'
})
export class TimeAgoPipe implements PipeTransform {

 transform(value: any): string {
    if (!value) return '';
    
    let date: Date;
    if (value instanceof Date) {
      date = value;
    } else if (value.toDate) {
      date = value.toDate();
    } else {
      date = new Date(value);
    }
    
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    const intervals: { [key: string]: number } = {
      'an': 31536000,
      'mois': 2592000,
      'semaine': 604800,
      'jour': 86400,
      'heure': 3600,
      'minute': 60
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      if (interval >= 1) {
        return `il y a ${interval} ${unit}${interval > 1 ? 's' : ''}`;
      }
    }
    
    return 'à l\'instant';
  }
}