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
        enum: ['CEO office', 'human resources', 'finance', 'public relations', 'information technology'],
        required: true,
    },
    jobTitle: {
        type: String,
        required: true,
        trim: true,
    },
    annualBalance: {
        type: Number,
        default: 30,
    },
    sickBalance: {
        type: Number,
        default: 15,
    },
    role: {
        type: String,
        enum: ['employee', 'manager', 'HR'],
        default: 'employee',
        required: true,
    },

    // نسوي ابروفل حق ادمن 

}, { timestamps: true })

const User = mongoose.model('User', userSchema)

module.exports = User