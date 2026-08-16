const DEPARTMENT_WEIGHTS = {

    "Pothole": 4,
"Road Damage": 4,
"Traffic Signal": 4,
"Street Light": 3,
"Garbage": 2,
"Illegal Dumping": 2,
"Water Leak": 5,
"Drainage": 5,
"Sewage": 5,
"Tree Fall": 2,
"General Complaint": 1,
"Others": 1

};

function calculatePriority(complaintType, duplicateCount) {

    const departmentWeight =
        DEPARTMENT_WEIGHTS[complaintType] ??
        DEPARTMENT_WEIGHTS["Others"];

    let duplicateScore = 1;

    if (duplicateCount <= 3)
        duplicateScore = 1;

    else if (duplicateCount <= 10)
        duplicateScore = 2;

    else if (duplicateCount <= 25)
        duplicateScore = 3;

    else
        duplicateScore = 4;

    const priorityScore =
        departmentWeight +
        duplicateScore;

    let priority = "Low";

    if (priorityScore >= 8)
        priority = "High";

    else if (priorityScore >= 5)
        priority = "Medium";

    return {

        priority,

        priorityScore,

        departmentWeight,

        duplicateScore,

        duplicateCount,

        reason:
            `Department Weight (${departmentWeight}) + Duplicate Score (${duplicateScore}) = ${priorityScore}`

    };

}

module.exports = calculatePriority;