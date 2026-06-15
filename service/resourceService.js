import { Resource } from '../model/resource.js'
import { validateToken } from '../middleware/auth.js'
import { createResourceEmbedding, updateResourceEmbedding, deleteResourceEmbedding, searchSimilarResources } from './vectorService.js'

// Create Resource (Admin only)
export const createResource = async (data, token) => {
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
        
        data.createdBy = auth.payload.id
        data.availableQuantity = data.totalQuantity
        
        const resource = await Resource.create(data)
        
        // Create vector embedding for the resource
        await createResourceEmbedding(
            resource._id,
            resource.resourceName,
            resource.description,
            resource.resourceType,
            auth.payload.id
        );
        
        response = { 
            code: 200, 
            message: "Resource created successfully!",
            resourceId: resource._id
        }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Get All Resources
export const getAllResources = async (token, page, size) => {
    let response = {}
    try {
        const auth = validateToken(token)
        if (!auth.valid) {
            response = { code: 401, message: "Invalid token!" }
            return response
        }
        
        const skip = (page - 1) * size
        const resources = await Resource.find({ status: 1 })
            .skip(skip)
            .limit(size)
            .sort({ createdat: -1 })
        
        const totalrecords = await Resource.countDocuments({ status: 1 })
        
        response = { 
            code: 200, 
            page: page, 
            size: size, 
            totalpages: Math.ceil(totalrecords / size), 
            resources: resources 
        }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Search Resources by Vector Similarity (Semantic Search)
export const searchResourcesByVector = async (queryText, token, limit = 10) => {
    let response = {}
    try {
        const auth = validateToken(token)
        if (!auth.valid) {
            response = { code: 401, message: "Invalid token!" }
            return response
        }
        
        const similarResources = await searchSimilarResources(queryText, limit);
        
        response = { 
            code: 200, 
            query: queryText,
            results: similarResources 
        }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Get Available Resources
export const getAvailableResources = async (token, page, size) => {
    let response = {}
    try {
        const auth = validateToken(token)
        if (!auth.valid) {
            response = { code: 401, message: "Invalid token!" }
            return response
        }
        
        const skip = (page - 1) * size
        const resources = await Resource.find({ 
            availableQuantity: { $gt: 0 },
            status: 1 
        })
            .skip(skip)
            .limit(size)
            .sort({ createdat: -1 })
        
        const totalrecords = await Resource.countDocuments({ 
            availableQuantity: { $gt: 0 },
            status: 1 
        })
        
        response = { 
            code: 200, 
            page: page, 
            size: size, 
            totalpages: Math.ceil(totalrecords / size), 
            resources: resources 
        }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Get Resource by ID
export const getResourceById = async (id, token) => {
    let response = {}
    try {
        const auth = validateToken(token)
        if (!auth.valid) {
            response = { code: 401, message: "Invalid token!" }
            return response
        }
        
        const resource = await Resource.findById(id)
        
        if (!resource) {
            response = { code: 404, message: "Resource not found!" }
            return response
        }
        
        response = { code: 200, resource: resource }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Update Resource (Admin only) - Also updates vector embedding
export const updateResource = async (id, data, token) => {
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
        
        data.updatedBy = auth.payload.id
        const resource = await Resource.findByIdAndUpdate(id, data, { new: true })
        
        if (!resource) {
            response = { code: 404, message: "Resource not found!" }
            return response
        }
        
        // Update vector embedding
        await updateResourceEmbedding(
            resource._id,
            resource.resourceName,
            resource.description,
            resource.resourceType,
            auth.payload.id
        );
        
        response = { code: 200, message: "Resource updated successfully!" }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Delete Resource (Admin only) - Also deletes vector embedding
export const deleteResource = async (id, token) => {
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
        
        const resource = await Resource.findByIdAndDelete(id)
        
        if (!resource) {
            response = { code: 404, message: "Resource not found!" }
            return response
        }
        
        // Delete vector embedding
        await deleteResourceEmbedding(id);
        
        response = { code: 200, message: "Resource deleted successfully!" }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Bulk create embeddings for existing resources
export const createBulkEmbeddings = async (token) => {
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
        
        const resources = await Resource.find({ status: 1 });
        let count = 0;
        
        for (const resource of resources) {
            await createResourceEmbedding(
                resource._id,
                resource.resourceName,
                resource.description,
                resource.resourceType,
                auth.payload.id
            );
            count++;
        }
        
        response = { 
            code: 200, 
            message: `Successfully created ${count} embeddings!` 
        }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}