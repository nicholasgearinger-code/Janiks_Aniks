# Automatic inventory reservations — deployment checklist

This change is **not active just because it was committed to GitHub**. Supabase SQL and the live Edge Functions must be deployed before accepting real orders.

## Deployment order

1. Confirm that `supabase/schema.sql`, `supabase/orders.sql`, `supabase/inventory.sql`, and (for the current GCash flow) the customer order history/pickup migrations are already installed.
2. In the **Supabase SQL Editor**, run the full file: **`supabase/atomic-order-inventory.sql`**. It adds `order_items.inventory_reserved`, reservation and release triggers, and an optional PayMongo cleanup function. It does not retroactively decrement existing orders.
3. Deploy the changed live GCash endpoint: `supabase functions deploy create-gcash-order --project-ref YOUR_PROJECT_REF` (with your existing Supabase CLI login and project configuration).
4. If PayMongo checkout is enabled, also deploy: `supabase functions deploy create-checkout --project-ref YOUR_PROJECT_REF`. Do not enable PayMongo before its payment-confirmation/webhook reconciliation is ready.
5. No redeploy is required for `confirm-gcash-payment`: it updates the order to paid, and the reservation stays deducted. Payment status is never changed by the browser.
6. Verify a **test product only** in a staging/test environment (or a supervised store test):
   - Set tracked stock to 1 and publish it.
   - Submit a GCash order for quantity 1: available stock becomes 0.
   - Attempt another order for the same product: checkout must reject with out-of-stock.
   - Confirm the first payment: stock must **remain 0** (no second deduction).
   - Cancel a different unpaid test order from Store Manager: stock must return to its previous value **once**; saving the cancellation again must not restock twice.
   - A deleted unsuccessful checkout must restore its reserved stock.
   - Refresh a category/product page: the item should display **Sold Out** and Add to Bag be disabled.
7. If these tests fail, stop accepting purchases until the migration and deployed function versions are verified.

## Rules

- Tracked stock (`stock_quantity` integer) is atomically decreased when an order's items are created, not on payment verification. This protects the last item against concurrent customers.
- `stock_quantity = 0` means **Sold Out**; `stock_quantity IS NULL` means stock is not tracked and is not reserved.
- Cancelled orders or orders marked payment **failed** release held stock once. Deleting failed checkout records releases held stock.
- Pending/manual GCash payments are **not automatically expired**: the customer may already have paid, and an expiry could cause a real double sale. Staff must independently verify payment before cancelling an unpaid order to release stock.
- The optional `janiks_expire_unpaid_checkout_orders()` function is intended **only for abandoned PayMongo orders** after 72 hours. It does not run automatically until you explicitly schedule it; reconcile provider payment status first. Do not schedule it if successful PayMongo payment status is not reliably synchronized.
- The underlying product row lock makes stock checks and reductions part of the same Postgres transaction. Multi-item insert failures roll back the entire stock deduction statement.
- Front-end cart limits are advisory; only the database guarantees inventory safety.
- For any earlier orders placed before migration, reconcile the inventory manually; the migration deliberately leaves their stock/reservation flags unchanged.

## Live confirmation

In Supabase SQL Editor (no customer-specific data exposed):

```sql
select column_name
from information_schema.columns
where table_schema='public' and table_name='order_items'
  and column_name='inventory_reserved';

select tgname
from pg_trigger
where tgrelid='public.order_items'::regclass
  and tgname in ('janiks_reserve_order_item',
                 'janiks_restore_deleted_order_item',
                 'janiks_guard_order_item_edit');
```

The first query must return `inventory_reserved`, and the second must list all three triggers.
