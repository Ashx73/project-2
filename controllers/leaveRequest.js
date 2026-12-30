const LeaveRequest = require('../models/leaveRequest')


const index = async (req,res) => {
    const allLeves = await LeaveRequest.find({})
    res.render('leaveRequest/index.ejs', {leaveRequests: allLeves})
}

const showLeaveForm = (req,res) => {
    res.render('leaveRequest/new.ejs')
}

const create = async (req,res) =>{
    req.body.employee = req.session.user._id
    const newLeave = await LeaveRequest.create(req.body)
    console.log(newLeave)
    res.redirect('/leaveRequests')
}

const show = async (req,res) => {
    const allLeves = await LeaveRequest.findById(req.params.leaveRequestId).populate('employee')
    res.render('leaveRequest/show.ejs', {leaveRequest: allLeves })
}

const edit = async (req,res) => {
    const allLeves = await LeaveRequest.findById(req.params.leaveRequestId).populate('employee')
    res.render('leaveRequest/edit.ejs', {leaveRequest: allLeves})
}

module.exports = {
    index,
    showLeaveForm,
    create,
    show,
    edit,
}