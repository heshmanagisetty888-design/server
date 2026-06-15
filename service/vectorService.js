import { pipeline } from "@xenova/transformers";
import { ResourceEmbedding } from '../model/resourceEmbedding.js';
import { Resource } from '../model/resource.js';

// Generate vector embedding from text
export async function generateVector(text) {
    try {
        const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        const feature = await extractor(text, { pooling: 'mean', normalize: true });
        return Array.from(feature.data);
    } catch (error) {
        console.error("Error generating vector:", error);
        return null;
    }
}

// Cosine Similarity Calculation
export function cosineSimilarity(Q, T) {
    let dot = 0;
    let mag1 = 0;
    let mag2 = 0;

    for (let i = 0; i < Q.length; i++) {
        dot += Q[i] * T[i];
        mag1 += Q[i] * Q[i];
        mag2 += T[i] * T[i];
    }

    mag1 = Math.sqrt(mag1);
    mag2 = Math.sqrt(mag2);

    if (mag1 == 0 || mag2 == 0)
        return 0;

    return dot / (mag1 * mag2);
}

// Create and store embedding for a resource
export const createResourceEmbedding = async (resourceId, resourceName, description, resourceType, createdBy) => {
    try {
        // Combine text for embedding
        const combinedText = `${resourceName} ${description || ''} ${resourceType}`.trim();
        
        // Generate vector
        const embedding = await generateVector(combinedText);
        
        if (!embedding) {
            console.error("Failed to generate embedding");
            return null;
        }
        
        // Save embedding
        const resourceEmbedding = await ResourceEmbedding.findOneAndUpdate(
            { resourceId: resourceId },
            {
                resourceId: resourceId,
                resourceName: resourceName,
                description: description,
                combinedText: combinedText,
                embedding: embedding,
                createdBy: createdBy,
                updatedAt: new Date()
            },
            { upsert: true, new: true }
        );
        
        return resourceEmbedding;
    } catch (error) {
        console.error("Error creating resource embedding:", error);
        return null;
    }
};

// Search similar resources using vector similarity
export const searchSimilarResources = async (queryText, limit = 5) => {
    try {
        // Generate query vector
        const queryVector = await generateVector(queryText);
        
        if (!queryVector) {
            return [];
        }
        
        // Get all embeddings
        const allEmbeddings = await ResourceEmbedding.find().populate('resourceId').lean();
        
        // Calculate similarity scores
        const results = [];
        for (const embedding of allEmbeddings) {
            const similarity = cosineSimilarity(queryVector, embedding.embedding);
            results.push({
                resourceId: embedding.resourceId,
                resourceName: embedding.resourceName,
                description: embedding.description,
                combinedText: embedding.combinedText,
                similarity: similarity
            });
        }
        
        // Sort by similarity (highest first) and take top 'limit'
        results.sort((a, b) => b.similarity - a.similarity);
        
        return results.slice(0, limit);
    } catch (error) {
        console.error("Error searching similar resources:", error);
        return [];
    }
};

// Update embedding when resource is updated
export const updateResourceEmbedding = async (resourceId, resourceName, description, resourceType, updatedBy) => {
    return await createResourceEmbedding(resourceId, resourceName, description, resourceType, updatedBy);
};

// Delete embedding when resource is deleted
export const deleteResourceEmbedding = async (resourceId) => {
    try {
        await ResourceEmbedding.findOneAndDelete({ resourceId: resourceId });
        return true;
    } catch (error) {
        console.error("Error deleting resource embedding:", error);
        return false;
    }
};