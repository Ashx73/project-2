const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    fullName: {
        type: String,
        required: true,
        trim: true,
    },
    department: {
        type: String,
        enum: ['CEO Office', 'Human Resources', 'Finance', 'Public Relations', 'Information Technology'],
        required: true,
    },
    jobTitle: {
        type: String,
        required: true,
        trim: true,
    },
    leaveBalance: {
        type: Number,
        default: 30,
        required: true,
    },
    role: {
        type: String,
        enum: ['Employee', 'Manager', 'HR'],
        default: 'Employee',
        required: true,
    },

    // نسوي ابروفل حق ادمن 

}, { timestamps: true })

const User = mongoose.model('User', userSchema)

module.exports = User