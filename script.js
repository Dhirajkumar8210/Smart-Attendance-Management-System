let students = JSON.parse(localStorage.getItem("students")) || [];

// Today's date
function todayDate() {
  let date = new Date();
  let year = date.getFullYear();
  let month = String(date.getMonth() + 1).padStart(2, "0");
  let day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Add Student
function addStudent() {
  let name = document.getElementById("studentName").value.trim();
  let roll = document.getElementById("rollNumber").value.trim();

  if (!name || !roll) {
    alert("Please enter student details!");
    return;
  }

  if (students.some((s) => s.roll === roll)) {
    alert("Roll number already exists!");
    return;
  }

  students.push({
    name: name,
    roll: roll,
    status: "Not Marked",
    history: [],
  });

  saveData();

  document.getElementById("studentName").value = "";
  document.getElementById("rollNumber").value = "";

  displayStudents();
}

// Save Data
function saveData() {
  localStorage.setItem("students", JSON.stringify(students));
}

// Mark Attendance
function markAttendance(index, status) {
  let student = students[index];
  let date = todayDate();

  if (!student.history) {
    student.history = [];
  }

  let record = student.history.find((r) => r.date === date);

  if (record) {
    record.status = status;
  } else {
    student.history.push({
      date: date,
      status: status,
    });
  }

  student.status = status;

  saveData();
  displayStudents();
}

// Delete Student
function deleteStudent(index) {
  let confirmDelete = confirm("Are you sure you want to delete this student?");

  if (confirmDelete) {
    students.splice(index, 1);
    saveData();
    displayStudents();
  }
}

// Calculate Percentage
function getPercentage(student) {
  let history = student.history || [];

  let marked = history.length;
  let present = history.filter((r) => r.status === "Present").length;

  if (marked === 0) return 0;

  return Math.round((present / marked) * 100);
}

// Display Students
function displayStudents() {
  let list = document.getElementById("studentList");
  let search = document.getElementById("searchStudent");

  let query = search ? search.value.toLowerCase().trim() : "";

  list.innerHTML = "";

  students.forEach((student, index) => {
    if (!student.history) {
      student.history = [];
    }

    let matches =
      student.name.toLowerCase().includes(query) ||
      student.roll.toLowerCase().includes(query);

    if (!matches) return;

    let todayRecord = student.history.find((r) => r.date === todayDate());

    let status = todayRecord ? todayRecord.status : "Not Marked";

    let percentage = getPercentage(student);

    let historyHTML = student.history
      .map(
        (record) => `
            <p>${record.date} - ${record.status}</p>
        `,
      )
      .join("");

    let row = document.createElement("div");
    row.className = "student-row";

    let details = document.createElement("div");

    let name = document.createElement("strong");
    name.textContent = student.name;

    let roll = document.createElement("p");
    roll.textContent = "Roll No: " + student.roll;

    let statusText = document.createElement("p");
    statusText.textContent = "Today's Status: " + status;

    let percent = document.createElement("p");
    percent.textContent = "Attendance: " + percentage + "%";

    let historyTitle = document.createElement("p");
    historyTitle.textContent = "Attendance History:";

    let history = document.createElement("div");
    history.innerHTML = historyHTML;

    details.append(name, roll, statusText, percent, historyTitle, history);

    let actions = document.createElement("div");
    actions.className = "actions";

    let presentBtn = document.createElement("button");
    presentBtn.textContent = "Present";
    presentBtn.onclick = () => markAttendance(index, "Present");

    let absentBtn = document.createElement("button");
    absentBtn.textContent = "Absent";
    absentBtn.onclick = () => markAttendance(index, "Absent");

    let deleteBtn = document.createElement("button");

    deleteBtn.textContent = "Delete";

    deleteBtn.style.background = "#dc2626";

    deleteBtn.onclick = () => deleteStudent(index);

    actions.append(presentBtn, absentBtn, deleteBtn);

    row.append(details, actions);
    list.appendChild(row);
  });

  updateDashboard();
}

// Dashboard
function updateDashboard() {
  let today = todayDate();

  let present = 0;
  let absent = 0;

  students.forEach((student) => {
    let record = (student.history || []).find((r) => r.date === today);

    if (record?.status === "Present") present++;
    if (record?.status === "Absent") absent++;
  });

  document.getElementById("totalStudents").innerText = students.length;

  document.getElementById("presentCount").innerText = present;

  document.getElementById("absentCount").innerText = absent;
}

// Load Data
displayStudents();

function downloadReport() {
  let csv = "Name,Roll Number,Date,Status\n";

  students.forEach((student) => {
    (student.history || []).forEach((record) => {
      csv += `"${student.name}","${student.roll}","${record.date}","${record.status}"\n`;
    });
  });

  let file = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  let link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "Attendance_Report.csv";
  link.click();

  URL.revokeObjectURL(link.href);
}
