
import { Cow } from '../types/types';

export const parseCsv = (data: string): Cow[] => {
    // Add your CSV parsing logic here and return the list of Cow objects
    // Example return value:
    return [];
  };
  
  export const downloadCsv = (data: any[], fileName: string) => {
    const csvData = data.map(row => Object.values(row).join(',')).join('\n');
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
  };
  