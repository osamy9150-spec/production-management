/// ===================== الكلاس: Student (مع التغليف) =====================
class Student {
    #name;
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {
        // التعيين عبر الـ setters لتمر كل القيم على "حارس الأمان"
        this.name = name;
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    // دالة مساعدة خاصة للتحقق من الأرقام (0 - 100)
    static #validateNumber(value, label) {
        if (value === "" || value === null || value === undefined || String(value).trim() === "") {
            throw new Error("حقل" + label + " مطلوب ولا يمكن تركه فارغاً.");
        }
        const num = Number(value);
        if (Number.isNaN(num)) {
            throw new Error("قيمة" + label + " يجب أن تكون رقماً صحيحاً");
        }
        if (num < 0 || num > 100) {
            throw new Error("قيمة" + label + " يجب أن تكون بين 0 و 100.");
        }
        return num;
    }

    get name() { return this.#name; }
    set name(value) {
        if (typeof value !== "string" || value.trim() === "") {
            throw new Error("اسم الطالب مطلوب ولا يمكن تركه فارغاً.");
        }
        this.#name = value.trim();
    }

    get grade1() { return this.#grade1; }
    set grade1(value) { this.#grade1 = Student.#validateNumber(value, "درجة المادة الأولى"); }

    get grade2() { return this.#grade2; }
    set grade2(value) { this.#grade2 = Student.#validateNumber(value, "درجة المادة الثانية"); }

    get grade3() { return this.#grade3; }
    set grade3(value) { this.#grade3 = Student.#validateNumber(value, "درجة المادة الثالثة"); }

    get attendance() { return this.#attendance; }
    set attendance(value) { this.#attendance = Student.#validateNumber(value, "نسبة الحضور"); }

    // متوسط الدرجات
    getAverage() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }
}

// ===================== المتغيرات والعناصر =====================
const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

// حماية من إدخال أكواد HTML داخل الاسم
function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// ===================== زر إضافة طالب =====================
addBtn.onclick = function () {
    try {
        const student = new Student(
            nameInput.value,
            grade1Input.value,
            grade2Input.value,
            grade3Input.value,
            attendanceInput.value
        );

        studentsList.push(student);
        errorBox.textContent = "";
        renderStudents();

        // تفريغ الحقول
        nameInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";
        nameInput.focus();
    } catch (error) {
        errorBox.textContent = error.message;
    }
};

function renderStudents() {
    studentsBox.innerHTML = `
    <ul class="list-group">
      ${studentsList.map((s, i) => `
        <li class="list-group-item student-item">
          <span>${i + 1}. ${escapeHTML(s.name)}</span>
          <span class="badge text-bg-secondary">المتوسط: ${s.getAverage().toFixed(2)}</span>
        </li>`).join("")}
    </ul>`;
}

// ===================== زر لجنة الرأفة =====================
mercyBtn.onclick = function () {
    // Filter: الطلاب المتعثرون (المتوسط بين 40 و 49)
    const struggling = studentsList.filter(s => {
        const avg = s.getAverage();
        return avg >= 40 && avg <= 49;
    });

    // Map: إضافة 5 درجات رأفة للمتوسط
    const afterMercy = struggling.map(s => ({
        name: s.name,
        newAverage: s.getAverage() + 5
    }));

    // Reduce: مجموع المتوسطات الجديدة
    const total = afterMercy.reduce((sum, s) => sum + s.newAverage, 0);
    const generalAverage = afterMercy.length > 0 ? total / afterMercy.length : 0;

    // عرض التقرير
    if (afterMercy.length === 0) {
        reportBox.innerHTML = `
      <div class="alert alert-info mb-0">لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49) حالياً.</div>`;
        return;
    }

    reportBox.innerHTML = `
    <div class="alert alert-success">
      <p class="mb-1"><strong>عدد الطلاب المتعثرين:</strong> ${afterMercy.length}</p>
      <p class="mb-0"><strong>المتوسط العام بعد الرأفة:</strong> ${generalAverage.toFixed(2)}</p>
    </div>
    <ul class="list-group">
      ${afterMercy.map(s => `
        <li class="list-group-item student-item">
          <span>${escapeHTML(s.name)}</span>
          <span class="badge text-bg-success">${s.newAverage.toFixed(2)}</span>
        </li>`).join("")}
    </ul>`;
};