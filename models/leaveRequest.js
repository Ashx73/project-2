const mongoose = require('mongoose')

const commentSchema = new mongoose.Schema({
    text:{
        type: String,
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    createdAt: {
        type: Date,
        required: true,
    }
},{timestamps: true})

const leaveRequestSchema = new mongoose.Schema({
    leaveType: {
        type: String,
        enum: ['Annual Leave', 'Sick Leave', 'Emergency', 'Unpaid'],
        required: true,
    },
    startDate: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
        required: true
    },
    reason: {
        type: String,
        trim: true, // delete extra spaces
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending',
        required: true,
    },
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    comments: [commentSchema]
}, {timestamps: true})

const LeaveRequest = mongoose.model('LeaveRequest', leaveRequestSchema)

module.exports = LeaveRequest