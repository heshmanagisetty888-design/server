import mongoose from 'mongoose'

const resourceEmbeddingSchema = new mongoose.Schema({
    resourceId: {type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true, unique: true},
    resourceName: {type: String, required: true},
    description: {type: String, required: false},
    combinedText: {type: String, required: true}, // resourceName + " " + description + " " + resourceType
    embedding: {type: [Number], required: true}, // Vector array
    createdBy: {type: Number, required: true},
    createdAt: {type: Date, default: Date.now},
    updatedAt: {type: Date, default: Date.now}
});

// Create index for vector search (MongoDB Atlas Vector Search)
// Run this in MongoDB Atlas: db.resourceembeddings.createIndex({ embedding: "vector" })

export const ResourceEmbedding = mongoose.model('ResourceEmbedding', resourceEmbeddingSchema)