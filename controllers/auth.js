const bcrypt = require('bcrypt')

const User = require('../models/user')
const LeaveRequest = require('../models/leaveRequest')

let home = (req, res) => {
    res.render('home.ejs')
}

const showSignUpForm = (req, res) => {
    res.render('auth/sign-up.ejs')
}

const signUp = async (req, res) => {
    
    const userInDatabase = await User.findOne({ username: req.body.username })
    
    if (userInDatabase) {
        return res.render('error.ejs', {message: 'Username already taken'})
    }
    
    if (req.body.password !== req.body.confirmPassword) {
        return res.render('error.ejs',{message:'Password and Confirm Password must match'})
    }
    
    const hashedPassword = bcrypt.hashSync(req.body.password, 10)
    req.body.password = hashedPassword

    const createdUser = await User.create(req.body)
    
    req.session.user = {
        username: createdUser.username,
        _id: createdUser._id,
        role: createdUser.role
    }

    req.session.save(() => {
        res.redirect('/')
    })
}

const showSignInForm = (req, res) => {
    res.render('auth/sign-in.ejs')
}

const signIn = async (req, res) => {
    const userInDatabase = await User.findOne({ username: req.body.username })

    if(!userInDatabase) {
        return res.render('error.ejs',{message:'Login failed. Please try again.'})
    }

    const validPassword = bcrypt.compareSync(req.body.password, userInDatabase.password)

    if (!validPassword) {
        return res.render('error.ejs',{message:'Login failed. Please try again.'})
    }

    req.session.user = {
        username: userInDatabase.username,
        _id: userInDatabase._id,
        role: userInDatabase.role
    }

    req.session.save(() => {
        res.redirect('/')
    })
}

const signOut = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/')
    })
}

const showDashboard = async (req, res) => {
    const user = await User.findById(req.session.user._id)

    let filter = {}
    if (user.role === 'employee') {
        filter = { employee: user._id }
    }

    const requests = await LeaveRequest.find(filter)

    const stats = {
        total: requests.length,
        pending: requests.filter(request => request.status === 'pending').length,
        approved: requests.filter(request => request.status === 'approved').length,
        rejected: requests.filter(request => request.status === 'rejected').length,
    }

    const byType = {
        Annual: requests.filter(request => request.leaveType === 'Annual').length,
        Sick: requests.filter(request => request.leaveType === 'Sick').length,
        Emergency: requests.filter(request => request.leaveType === 'Emergency').length,
        Unpaid: requests.filter(request => request.leaveType === 'Unpaid').length,
    }

    res.render('dashboard.ejs', { user, stats, byType })
}
module.exports = {
    home,
    showSignUpForm,
    signUp,
    showSignInForm,
    signIn,
    signOut,
    showDashboard
}