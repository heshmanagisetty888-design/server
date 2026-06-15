import { Booking } from '../model/booking.js'
import { Resource } from '../model/resource.js'
import { validateToken } from '../middleware/auth.js'

// Check for time conflict
const checkConflict = async (resourceId, startTime, endTime) => {
    const conflict = await Booking.findOne({
        resourceId: resourceId,
        status: 1,
        $or: [
            { startTime: { $lt: endTime, $gte: startTime } },
            { endTime: { $gt: startTime, $lte: endTime } },
            { startTime: { $lte: startTime }, endTime: { $gte: endTime } }
        ]
    })
    return conflict
}

// Create Booking
export const createBooking = async (data, token) => {
    let response = {}
    try {
        const auth = validateToken(token)
        if (!auth.valid) {
            response = { code: 401, message: "Invalid token!" }
            return response
        }
        
        const resource = await Resource.findById(data.resourceId)
        if (!resource) {
            response = { code: 404, message: "Resource not found!" }
            return response
        }
        
        if (resource.availableQuantity < data.quantity) {
            response = { code: 400, message: "Insufficient quantity available!" }
            return response
        }
        
        if (data.startTime && data.endTime) {
            const conflict = await checkConflict(data.resourceId, new Date(data.startTime), new Date(data.endTime))
            if (conflict) {
                response = { code: 409, message: "Time slot already booked!" }
                return response
            }
        }
        
        const bookingData = {
            userId: auth.payload.id,
            resourceId: data.resourceId,
            resourceName: resource.resourceName,
            quantity: data.quantity,
            startTime: data.startTime || new Date(),
            endTime: data.endTime || new Date(Date.now() + 24 * 60 * 60 * 1000),
            purpose: data.purpose || "",
            status: 1,
            totalCost: (data.quantity * (resource.costPerHour || 0)),
            createdBy: auth.payload.id
        }
        
        const booking = await Booking.create(bookingData)
        
        resource.availableQuantity -= data.quantity
        await resource.save()
        
        response = { 
            code: 200, 
            message: "Resource booked successfully!",
            bookingId: booking._id,
            bookingReference: booking.bookingReference
        }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Get My Bookings
export const getMyBookings = async (token, page, size) => {
    let response = {}
    try {
        const auth = validateToken(token)
        if (!auth.valid) {
            response = { code: 401, message: "Invalid token!" }
            return response
        }
        
        const skip = (page - 1) * size
        const bookings = await Booking.find({ userId: auth.payload.id })
            .skip(skip)
            .limit(size)
            .sort({ startTime: -1 })
        
        const totalrecords = await Booking.countDocuments({ userId: auth.payload.id })
        
        response = { 
            code: 200, 
            page: page, 
            size: size, 
            totalpages: Math.ceil(totalrecords / size), 
            bookings: bookings 
        }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Get All Bookings (Admin only)
export const getAllBookings = async (token, page, size) => {
    let response = {}
    try {
        const auth = validateToken(token)
        if (!auth.valid) {
            response = { code: 401, message: "Invalid token!" }
            return response
        }
        
        if (auth.payload.role < 2) {
            response = { code: 403, message: "Admin access required!" }
            return response
        }
        
        const skip = (page - 1) * size
        const bookings = await Booking.find()
            .skip(skip)
            .limit(size)
            .sort({ createdat: -1 })
        
        const totalrecords = await Booking.countDocuments()
        
        response = { 
            code: 200, 
            page: page, 
            size: size, 
            totalpages: Math.ceil(totalrecords / size), 
            bookings: bookings 
        }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Cancel Booking
export const cancelBooking = async (bookingId, token) => {
    let response = {}
    try {
        const auth = validateToken(token)
        if (!auth.valid) {
            response = { code: 401, message: "Invalid token!" }
            return response
        }
        
        const booking = await Booking.findById(bookingId)
        if (!booking) {
            response = { code: 404, message: "Booking not found!" }
            return response
        }
        
        if (booking.userId !== auth.payload.id && auth.payload.role < 2) {
            response = { code: 403, message: "Unauthorized!" }
            return response
        }
        
        if (booking.status !== 1) {
            response = { code: 400, message: "Only confirmed bookings can be cancelled!" }
            return response
        }
        
        booking.status = 2
        booking.updatedBy = auth.payload.id
        await booking.save()
        
        const resource = await Resource.findById(booking.resourceId)
        if (resource) {
            resource.availableQuantity += booking.quantity
            await resource.save()
        }
        
        response = { code: 200, message: "Booking cancelled successfully!" }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Get Booking by ID
export const getBookingById = async (bookingId, token) => {
    let response = {}
    try {
        const auth = validateToken(token)
        if (!auth.valid) {
            response = { code: 401, message: "Invalid token!" }
            return response
        }
        
        const booking = await Booking.findById(bookingId)
        
        if (!booking) {
            response = { code: 404, message: "Booking not found!" }
            return response
        }
        
        response = { code: 200, booking: booking }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}