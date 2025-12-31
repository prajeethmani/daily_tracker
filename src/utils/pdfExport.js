import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateProgressPDF = (habits, completions, getWeeklyStats, getMonthlyProgress, userName) => {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
  
    // Colors
    const primaryColor = [99, 102, 241];
    const textColor = [51, 51, 51];
    const lightGray = [150, 150, 150];
  
    // Header
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, pageWidth, 40, 'F');
  
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Daily Track', 20, 25);
  
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Progress Report - ${new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })}`, 20, 35);
  
    if (userName) {
      doc.text(`User: ${userName}`, pageWidth - 60, 25);
    }
  
    let yPos = 55;
  
    // Summary Stats
    const weeklyStats = getWeeklyStats(0);
    const monthlyProgress = getMonthlyProgress();
  
    const weeklyTotal = weeklyStats.reduce((sum, d) => sum + d.completed, 0);
    const weeklyPossible = weeklyStats.reduce((sum, d) => sum + d.total, 0);
    const weeklyAvg = weeklyPossible ? Math.round((weeklyTotal / weeklyPossible) * 100) : 0;
  
    const monthlyTotal = monthlyProgress.reduce((sum, w) => sum + w.completed, 0);
    const monthlyPossible = monthlyProgress.reduce((sum, w) => sum + w.total, 0);
    const monthlyAvg = monthlyPossible ? Math.round((monthlyTotal / monthlyPossible) * 100) : 0;
  
    doc.setTextColor(...textColor);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Summary', 20, yPos);
  
    yPos += 10;
  
    // Stats boxes
    const stats = [
      { label: 'Active Habits', value: habits.length },
      { label: 'Weekly Average', value: `${weeklyAvg}%` },
      { label: 'Monthly Average', value: `${monthlyAvg}%` },
      { label: 'Total Completions', value: Object.keys(completions).length }
    ];
  
    const boxWidth = (pageWidth - 50) / 4;
    stats.forEach((stat, i) => {
      const x = 20 + (i * (boxWidth + 5));
      doc.setFillColor(245, 245, 250);
      doc.roundedRect(x, yPos, boxWidth, 25, 3, 3, 'F');
    
      doc.setTextColor(...primaryColor);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text(String(stat.value), x + boxWidth/2, yPos + 12, { align: 'center' });
    
      doc.setTextColor(...lightGray);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(stat.label, x + boxWidth/2, yPos + 20, { align: 'center' });
    });
  
    yPos += 40;
  
    // Weekly Progress
    doc.setTextColor(...textColor);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Weekly Progress', 20, yPos);
  
    yPos += 8;
  
    const weeklyData = weeklyStats.map(day => [
      day.day,
      `${day.completed}/${day.total}`,
      `${day.percentage}%`
    ]);
  
    autoTable(doc, {
      startY: yPos,
      head: [['Day', 'Completed', 'Rate']],
      body: weeklyData,
      theme: 'striped',
      headStyles: { 
        fillColor: primaryColor,
        fontSize: 10
      },
      styles: { 
        fontSize: 9,
        cellPadding: 4
      },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 40, halign: 'center' },
        2: { cellWidth: 30, halign: 'center' }
      },
      margin: { left: 20, right: 20 }
    });
  
    yPos = doc.lastAutoTable.finalY + 15;
  
    // Habits List
    doc.setTextColor(...textColor);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Habits Overview', 20, yPos);
  
    yPos += 8;
  
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  
    const habitsData = habits.map(habit => {
      let monthlyCompletions = 0;
      const current = new Date(startOfMonth);
      while (current <= today) {
        const dateStr = current.toISOString().split('T')[0];
        if (completions[`${habit.id}-${dateStr}`]) {
          monthlyCompletions++;
        }
        current.setDate(current.getDate() + 1);
      }
      const progress = Math.round((monthlyCompletions / habit.goal) * 100);
    
      return [
        `${habit.emoji} ${habit.name}`,
        `${habit.goal} days`,
        `${monthlyCompletions}`,
        `${Math.min(progress, 100)}%`
      ];
    });
  
    autoTable(doc, {
      startY: yPos,
      head: [['Habit', 'Goal', 'Done', 'Progress']],
      body: habitsData,
      theme: 'striped',
      headStyles: { 
        fillColor: primaryColor,
        fontSize: 10
      },
      styles: { 
        fontSize: 9,
        cellPadding: 4
      },
      margin: { left: 20, right: 20 }
    });
  
    yPos = doc.lastAutoTable.finalY + 15;
  
    // Monthly Progress
    if (yPos < 230) {
      doc.setTextColor(...textColor);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Monthly Progress', 20, yPos);
    
      yPos += 8;
    
      const monthlyData = monthlyProgress.map(week => [
        week.week,
        `${week.completed}/${week.total}`,
        `${week.percentage}%`
      ]);
    
      autoTable(doc, {
        startY: yPos,
        head: [['Week', 'Completed', 'Rate']],
        body: monthlyData,
        theme: 'striped',
        headStyles: { 
          fillColor: primaryColor,
          fontSize: 10
        },
        styles: { 
          fontSize: 9,
          cellPadding: 4
        },
        margin: { left: 20, right: 20 }
      });
    }
  
    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setTextColor(...lightGray);
      doc.setFontSize(8);
      doc.text(
        `Generated by Daily Track • Page ${i} of ${pageCount}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }
  
    // Save
    doc.save(`DailyTrack_Progress_${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    alert('Failed to generate PDF. Please try again.');
  }
};

export const generateHabitDetailPDF = (habit, completions, startDate, endDate) => {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
  
    // Header
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, pageWidth, 35, 'F');
  
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(`${habit.emoji} ${habit.name}`, 20, 23);
  
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Habit Detail Report', pageWidth - 60, 23);
  
    let yPos = 50;
  
    // Calculate stats
    let totalDays = 0;
    let completedDays = 0;
    const current = new Date(startDate);
    const end = new Date(endDate);
    const dailyData = [];
  
    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0];
      const isCompleted = !!completions[`${habit.id}-${dateStr}`];
      totalDays++;
      if (isCompleted) completedDays++;
    
      dailyData.push([
        current.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        isCompleted ? '✓' : '✗'
      ]);
    
      current.setDate(current.getDate() + 1);
    }
  
    // Stats
    doc.setTextColor(51, 51, 51);
    doc.setFontSize(12);
    doc.text(`Goal: ${habit.goal} days/month`, 20, yPos);
    doc.text(`Completed: ${completedDays}/${totalDays} days`, 20, yPos + 8);
    doc.text(`Success Rate: ${Math.round((completedDays / totalDays) * 100)}%`, 20, yPos + 16);
  
    yPos += 30;
  
    // Daily breakdown
    autoTable(doc, {
      startY: yPos,
      head: [['Date', 'Status']],
      body: dailyData,
      theme: 'striped',
      headStyles: { 
        fillColor: [99, 102, 241],
        fontSize: 10
      },
      styles: { 
        fontSize: 9,
        cellPadding: 3
      },
      margin: { left: 20, right: 20 }
    });
  
    doc.save(`${habit.name.replace(/\s+/g, '_')}_Report.pdf`);
  } catch (error) {
    console.error('Error generating habit PDF:', error);
    alert('Failed to generate PDF. Please try again.');
  }
};
