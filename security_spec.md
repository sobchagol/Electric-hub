# Security Specification: ElectroHub

## Data Invariants
- Users can only read their own private profiles, but admins can read all.
- Products, Categories, Brands, and Banners are publicly readable.
- Only Admins can write (create/update/delete) Products, Categories, Brands, Banners, and Coupons.
- Users can create Orders, but only for themselves (`userId` must match `auth.uid`).
- Users can only read their own Orders. Admins can read all Orders.
- Only Admins can update Order status. Users can only cancel an Order if it's still 'pending'.
- Users can create Reviews for products. A user can only edit or delete their own review.
- `createdAt` is immutable.
- `updatedAt` must be set to `request.time`.

## "Dirty Dozen" Payloads (Deny Cases)
1. Creating a Product as a standard user.
2. Updating another user's profile `role` to 'admin'.
3. Creating an Order with a different `userId` than the authenticated user.
4. Reading all Orders as a standard user using a blanket query.
5. Deleting a Category as a standard user.
6. Updating a Product's `price` as a standard user.
7. Creating a Review with a spoofed `userId`.
8. Updating an Order's `status` to 'delivered' as a standard user.
9. Creating a Coupon with a different user's UID.
10. Injecting a 2MB string as a category description.
11. Setting `createdAt` to a future date manually.
12. Updating an Order and changing the `userId`.

## Red Team Audit Checklist
- [ ] Identity Spoofing blocked?
- [ ] Role escalation blocked?
- [ ] PII isolation enforced?
- [ ] Resource exhaustion (size limits) enforced?
- [ ] Total state locking for terminal Orders?
