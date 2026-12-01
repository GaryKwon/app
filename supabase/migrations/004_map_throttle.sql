CREATE TABLE map_provider_requests (
  provider text PRIMARY KEY CHECK (provider IN ('geocode', 'places')),
  last_request timestamptz NOT NULL
);
