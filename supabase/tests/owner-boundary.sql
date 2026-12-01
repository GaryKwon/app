-- Run within a petworld_member transaction after binding pw.viewer.
-- Parameters: $1 is the second test account's pet. No personal data returned.
SELECT (SELECT count(*) FROM pets WHERE id=$1)::int AS pets,
 (SELECT count(*) FROM records WHERE pet_id=$1)::int AS records,
 (SELECT count(*) FROM media WHERE pet_id=$1)::int AS files,
 (SELECT count(*) FROM schedules WHERE pet_id=$1)::int AS schedules,
 (SELECT count(*) FROM albums WHERE pet_id=$1)::int AS albums;

