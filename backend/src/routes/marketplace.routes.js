import { Router } from "express";
import {
  searchListings, listingsForBook, listSellers, sellerStorefront, topBooks,
} from "../controllers/marketplace.controller.js";

const router = Router();

router.get("/listings", searchListings);
router.get("/listings/book/:bookId", listingsForBook);
router.get("/sellers", listSellers);
router.get("/sellers/:id", sellerStorefront);
router.get("/top-books", topBooks);

export default router;
