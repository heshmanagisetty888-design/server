import mongoose from 'mongoose'

const resourceSchema = new mongoose.Schema({
    resourceName: {type: String, required: true},
    resourceType: {type: String, required: true},
    description: {type: String, required: false},
    totalQuantity: {type: Number, required: true},
    availableQuantity: {type: Number, required: true},
    location: {type: String, required: false},
    costPerHour: {type: Number, default: 0},
    specifications: {
        capacity: {type: Number, default: 0},
        brand: {type: String, default: ""},
        model: {type: String, default: ""},
        features: {type: [String], default: []}
    },
    images: {type: [String], default: []},
    status: {type: Number, default: 1},
    createdBy: {type: Number, required: true},
    updatedBy: {type: Number, default: null}
}, {
    timestamps: {createdAt: 'createdat', updatedAt: 'updatedat'}
});

export const Resource = mongoose.model('Resource', resourceSchema)