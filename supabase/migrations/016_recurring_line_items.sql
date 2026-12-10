-- Recurring line items.
--
-- A line item marked recurring is copied onto the next invoice created for the
-- same client, dated to that invoice, and stays recurring there so it keeps
-- carrying forward. Unticking it on the latest invoice stops the chain.

ALTER TABLE line_items
ADD COLUMN recurring BOOLEAN NOT NULL DEFAULT FALSE;

COMMENT ON COLUMN line_items.recurring IS 'Copied onto the next invoice created for the same client.';

CREATE INDEX idx_line_items_recurring ON line_items(invoice_id) WHERE recurring;
