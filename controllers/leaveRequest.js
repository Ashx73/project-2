const LeaveRequest = require('../models/leaveRequest')
const User = require('../models/user')


const index = async (req,res) => {
    let filter = {}
    if (req.session.user.role === 'employee') {
        filter = { employee: req.session.user._id }
    }
    const foundLeave = await LeaveRequest.find(filter).populate('employee')
    res.render('leaveRequest/index.ejs', { leaveRequests: foundLeave })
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
    const foundLeave = await LeaveRequest.findById(req.params.leaveRequestId).populate('employee').populate('comments.author')
    if (!foundLeave) {
        return res.render('error.ejs', { message: 'Leave request not found.' })
    }
    const isOwner = foundLeave.employee._id.equals(req.session.user._id)
    const isManager = req.session.user.role === 'manager'
    const isHR = req.session.user.role === 'HR'

    if (!isOwner && !isManager && !isHR) {
        return res.render('error.ejs', { message: 'You are not authorized to view this request.' })
    }
    res.render('leaveRequest/show.ejs', {leaveRequest: foundLeave })
}

const edit = async (req,res) => {
    const foundLeave = await LeaveRequest.findById(req.params.leaveRequestId).populate('employee')
    if (!foundLeave) {
        return res.render('error.ejs', { message: 'Leave request not found.' })
    }
    const isOwnerAndPending = foundLeave.employee._id.equals(req.session.user._id) && foundLeave.status === 'pending'
    const isHRAndApproved = req.session.user.role === 'HR' && foundLeave.status === 'approved'

    if (!isOwnerAndPending && !isHRAndApproved) {
    return res.render('error.ejs', { message: 'You are not authorized to modify this request.' })
    }
    res.render('leaveRequest/edit.ejs', {leaveRequest: foundLeave})
}

const update = async (req,res) => {
    const foundLeave = await LeaveRequest.findById(req.params.leaveRequestId)
    if (!foundLeave) {
        return res.render('error.ejs', { message: 'Leave request not found.' })
    }
    const isOwnerAndPending = foundLeave.employee._id.equals(req.session.user._id) && foundLeave.status === 'pending'
    const isHRAndApproved = req.session.user.role === 'HR' && foundLeave.status === 'approved'

    if (!isOwnerAndPending && !isHRAndApproved) {
    return res.render('error.ejs', { message: 'You are not authorized to modify this request.' })
    }
    await LeaveRequest.findByIdAndUpdate(req.params.leaveRequestId, req.body)
    res.redirect(`/leaveRequests/${req.params.leaveRequestId}`) 
}

const deleteRequest = async (req, res) => { 
    const foundLeave = await LeaveRequest.findById(req.params.leaveRequestId)
    if (!foundLeave) {
        return res.render('error.ejs', { message: 'Leave request not found.' })
    }
    const isOwnerAndPending = foundLeave.employee._id.equals(req.session.user._id) && foundLeave.status === 'pending'
    const isHRAndApproved = req.session.user.role === 'HR' && foundLeave.status === 'approved'

    if (!isOwnerAndPending && !isHRAndApproved) {
    return res.render('error.ejs', { message: 'You are not authorized to modify this request.' })
    }
    await LeaveRequest.findByIdAndDelete(req.params.leaveRequestId)
    res.redirect('/leaveRequests') 
}
const updateStatus = async (req,res) => {
    const foundLeave = await LeaveRequest.findById(req.params.leaveRequestId)
    if (!foundLeave) {
        return res.render('error.ejs', {message: 'Leave request not found.'})
    }
    if (req.session.user.role !== 'manager') {
        return res.render('error.ejs', {message:'You are not authorized to update this request status.'})
    }

    foundLeave.status = req.body.status
    
   if (req.body.status === 'approved' && foundLeave.leaveType !== 'Unpaid') {
        const diffInMs = foundLeave.endDate - foundLeave.startDate
        const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24)) + 1

        const employee = await User.findById(foundLeave.employee)
        if (employee) {
            if (foundLeave.leaveType === 'Annual') {
                employee.leaveBalance -= diffInDays
            } else if (foundLeave.leaveType === 'Sick') {
                employee.leaveBalance -= diffInDays
            }
            await employee.save()
        }
    }

    if(req.body.commentText && req.body.commentText.trim() !== '' ){
         foundLeave.comments.push({
            text: req.body.commentText, 
            author: req.session.user._id
        })
    }
    await foundLeave.save()
        res.redirect(`/leaveRequests/${req.params.leaveRequestId}`)
}
const addComment = async (req, res) => {
    const foundLeave = await LeaveRequest.findById(req.params.leaveRequestId)
    if (!foundLeave) {
        return res.render('error.ejs', { message: 'Leave request not found.' })
    }
    const isOwner = foundLeave.employee.equals(req.session.user._id)
    const isManager = req.session.user.role === 'manager'
    const isHR = req.session.user.role === 'HR'

    if (!isOwner && !isManager && !isHR) {
        return res.render('error.ejs', { message: 'You are not authorized to comment on this request.' })
    }

    if (req.body.commentText && req.body.commentText.trim() !== '') {
        foundLeave.comments.push({
            text: req.body.commentText,
            author: req.session.user._id
        })
        await foundLeave.save()
    }
    res.redirect(`/leaveRequests/${req.params.leaveRequestId}`)
}


module.exports = {
    index,
    showLeaveForm,
    create,
    show,
    edit,
    update,
    deleteRequest,
    updateStatus,
    addComment,
}