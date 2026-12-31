const LeaveRequest = require('../models/leaveRequest')


const index = async (req,res) => {
    const foundLeave = await LeaveRequest.find({}).populate('employee')
    res.render('leaveRequest/index.ejs', {leaveRequests: foundLeave})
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
    res.render('leaveRequest/show.ejs', {leaveRequest: foundLeave })
}

const edit = async (req,res) => {
    const foundLeave = await LeaveRequest.findById(req.params.leaveRequestId).populate('employee')
    if (!foundLeave) {
        return res.render('error.ejs', { message: 'Leave request not found.' })
    }
    res.render('leaveRequest/edit.ejs', {leaveRequest: foundLeave})
}

const update = async (req,res) => {
    const foundLeave = await LeaveRequest.findById(req.params.leaveRequestId)
    if (!foundLeave) {
        return res.render('error.ejs', { message: 'Leave request not found.' })
    }
    await LeaveRequest.findByIdAndUpdate(req.params.leaveRequestId, req.body)
    res.redirect(`/leaveRequests/${req.params.leaveRequestId}`) 
}

const deleteRequest = async (req, res) => { 
    const foundLeave = await LeaveRequest.findById(req.params.leaveRequestId)
    if (!foundLeave) {
        return res.render('error.ejs', { message: 'Leave request not found.' })
    }
    await LeaveRequest.findByIdAndDelete(req.params.leaveRequestId)
    res.redirect('/leaveRequests') 
}
const updateStatus = async (req,res) => {
    const foundLeave = await LeaveRequest.findById(req.params.leaveRequestId)
    if (!foundLeave) {
        return res.render('error.ejs', {message: 'Leave request not found.'})
    }
    if (req.session.user.role !== 'manager' && req.session.user.role !== 'HR') {
        return res.render('error.ejs', {message: 'Leave request not found.'})

    }
    foundLeave.status = req.body.status
    
    if(req.body.commentText && req.body.commentText.trim() !== '' ){
         foundLeave.comments.push({
            text: req.body.commentText, 
            author: req.session.user._id
        })
    }
    await foundLeave.save()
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
}