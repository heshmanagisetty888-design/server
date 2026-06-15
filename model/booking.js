import mongoose from 'mongoose'

const bookingSchema = new mongoose.Schema({
    userId: {type: Number, required: true},
    resourceId: {type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true},
    resourceName: {type: String, required: true},
    quantity: {type: Number, required: true, default: 1},
    startTime: {type: Date, required: true},
    endTime: {type: Date, required: true},
    purpose: {type: String, required: false},
    status: {type: Number, default: 1},
    totalCost: {type: Number, default: 0},
    bookingReference: {type: String, unique: true},
    createdBy: {type: Number, required: true},
    updatedBy: {type: Number, default: null}
}, {
    timestamps: {createdAt: 'createdat', updatedAt: 'updatedat'}
});

// Generate unique booking reference before saving
bookingSchema.pre('save', async function(next) {
    if (!this.bookingReference) {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const count = await mongoose.model('Booking').countDocuments();
        this.bookingReference = `BK-${year}${month}-${String(count + 1).padStart(4, '0')}`;
    }
    next();
});

export const Booking = mongoose.model('Booking', bookingSchema)