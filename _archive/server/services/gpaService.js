export const calculateGPAForSemester = (results) => {
  if (!results || results.length === 0) {
    return { sgpa: 0, creditsEarned: 0, totalCredits: 0 };
  }

  let totalPoints = 0;
  let totalCredits = 0;
  let creditsEarned = 0;

  results.forEach(res => {
    // Make sure course information is populated
    const creditHours = res.course?.creditHours || 0;
    totalCredits += creditHours;
    totalPoints += (res.gradePoint || 0) * creditHours;

    if (res.grade !== 'F') {
      creditsEarned += creditHours;
    }
  });

  const sgpa = totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0;

  return {
    sgpa,
    creditsEarned,
    totalCredits
  };
};

export const calculateCGPA = (allResults) => {
  if (!allResults || allResults.length === 0) {
    return { cgpa: 0, creditsEarned: 0, remainingCredits: 120, failedCredits: 0, standing: 'Pass' };
  }

  let totalPoints = 0;
  let totalCredits = 0;
  let creditsEarned = 0;
  let failedCredits = 0;

  // Track unique courses to identify repeated courses and keep highest grade
  const courseMap = {};

  allResults.forEach(res => {
    const courseCode = res.course?.code;
    if (!courseCode) return;

    const creditHours = res.course?.creditHours || 0;

    if (!courseMap[courseCode] || courseMap[courseCode].marks < res.marks) {
      courseMap[courseCode] = {
        gradePoint: res.gradePoint || 0,
        creditHours,
        grade: res.grade,
        marks: res.marks
      };
    }
  });

  // Calculate based on the best attempt of each course
  Object.values(courseMap).forEach(course => {
    totalCredits += course.creditHours;
    totalPoints += course.gradePoint * course.creditHours;

    if (course.grade !== 'F') {
      creditsEarned += course.creditHours;
    } else {
      failedCredits += course.creditHours;
    }
  });

  const cgpa = totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0;
  
  // Academic standing categories
  let standing = 'Pass';
  if (cgpa >= 3.6) {
    standing = 'Excellent';
  } else if (cgpa >= 3.0) {
    standing = 'Very Good';
  } else if (cgpa >= 2.5) {
    standing = 'Good';
  } else if (cgpa >= 2.0) {
    standing = 'Pass';
  } else if (cgpa >= 1.5) {
    standing = 'Warning';
  } else {
    standing = 'Probation';
  }

  // Assume standard required graduation credits is 120
  const requiredCredits = 120;
  const remainingCredits = Math.max(0, requiredCredits - creditsEarned);

  return {
    cgpa,
    creditsEarned,
    remainingCredits,
    failedCredits,
    standing
  };
};
