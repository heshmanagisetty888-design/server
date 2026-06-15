import express from 'express'
import * as resourceService from '../service/resourceService.js'
import * as bookingService from '../service/bookingService.js'

const router = express.Router()

// ==================== RESOURCE ROUTES ====================
router.post("/createresource", async (req, res) => {
    res.json(await resourceService.createResource(req.body, req.headers["token"]))
})

router.get("/getallresources/:PAGE/:SIZE", async (req, res) => {
    const page = parseInt(req.params.PAGE) || 1
    const size = parseInt(req.params.SIZE) || 10
    res.json(await resourceService.getAllResources(req.headers["token"], page, size))
})

// VECTOR SEARCH - Semantic search for resources
router.get("/searchresources/:QUERY/:LIMIT", async (req, res) => {
    const limit = parseInt(req.params.LIMIT) || 10
    res.json(await resourceService.searchResourcesByVector(req.params.QUERY, req.headers["token"], limit))
})

router.get("/getavailableresources/:PAGE/:SIZE", async (req, res) => {
    const page = parseInt(req.params.PAGE) || 1
    const size = parseInt(req.params.SIZE) || 10
    res.json(await resourceService.getAvailableResources(req.headers["token"], page, size))
})

router.get("/getresource/:ID", async (req, res) => {
    res.json(await resourceService.getResourceById(req.params.ID, req.headers["token"]))
})

router.put("/updateresource/:ID", async (req, res) => {
    res.json(await resourceService.updateResource(req.params.ID, req.body, req.headers["token"]))
})

router.delete("/deleteresource/:ID", async (req, res) => {
    res.json(await resourceService.deleteResource(req.params.ID, req.headers["token"]))
})

// Bulk create embeddings for existing resources
router.post("/bulkembeddings", async (req, res) => {
    res.json(await resourceService.createBulkEmbeddings(req.headers["token"]))
})

// ==================== BOOKING ROUTES ====================
router.post("/createbooking", async (req, res) => {
    res.json(await bookingService.createBooking(req.body, req.headers["token"]))
})

router.get("/getmybookings/:PAGE/:SIZE", async (req, res) => {
    const page = parseInt(req.params.PAGE) || 1
    const size = parseInt(req.params.SIZE) || 10
    res.json(await bookingService.getMyBookings(req.headers["token"], page, size))
})

router.get("/getallbookings/:PAGE/:SIZE", async (req, res) => {
    const page = parseInt(req.params.PAGE) || 1
    const size = parseInt(req.params.SIZE) || 10
    res.json(await bookingService.getAllBookings(req.headers["token"], page, size))
})

router.put("/cancelbooking/:ID", async (req, res) => {
    res.json(await bookingService.cancelBooking(req.params.ID, req.headers["token"]))
})

router.get("/getbooking/:ID", async (req, res) => {
    res.json(await bookingService.getBookingById(req.params.ID, req.headers["token"]))
})

export default router