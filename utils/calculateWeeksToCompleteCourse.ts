const calculateWeeksToCompleteCourse = (totalCourseHours: number) => {
  const dailyPracticeTimeInHours = 18 / 60;
  const totalPracticeDays = Number(totalCourseHours) / dailyPracticeTimeInHours;
  const totalWeeks = totalPracticeDays / 7;

  return Math.ceil(totalWeeks);
}

export default calculateWeeksToCompleteCourse;