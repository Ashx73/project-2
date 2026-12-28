const LeaveRequest = require('../models/leaveRequest')


const index = (req,res) => {
    res.render('leaveRequest/index.ejs')
}



module.exports = {
    index,
}