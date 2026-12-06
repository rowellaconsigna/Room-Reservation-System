class User {
    constructor(id, name, email, role) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
    }
}

// Inheritance/Polymorphism Principle Requirement
class Student extends User {
    constructor(id, name, email, studentId) {
        super(id, name, email, 'Student');
        this.studentId = studentId;
    }
}

module.exports = { User, Student };