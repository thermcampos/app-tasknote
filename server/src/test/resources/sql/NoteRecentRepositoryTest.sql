-- Users: the owner of the notes and another user whose notes must never show up
insert into tasknote.users (email, password, admin, created_at, inactivated_at, last_password_change)
select 'recent@domain.com', 'a1b2c3d4f5g6', false, current_timestamp, null, current_timestamp
where not exists (select 1 from tasknote.users where email = 'recent@domain.com');

insert into tasknote.users (email, password, admin, created_at, inactivated_at, last_password_change)
select 'other-recent@domain.com', 'a1b2c3d4f5g6', false, current_timestamp, null, current_timestamp
where not exists (select 1 from tasknote.users where email = 'other-recent@domain.com');

-- 12 active notes for the owner, "Recent note 1" being the oldest and "Recent note 12" the newest
insert into tasknote.notes (user_id, description, title, last_update, shared, archived)
select (select id from tasknote.users where email = 'recent@domain.com'),
       'Recent note ' || n, 'Recent note ' || n, current_timestamp - make_interval(hours => 13 - n), false, false
from generate_series(1, 12) as n;

-- Archived note, even if the most recently updated, must be excluded
insert into tasknote.notes (user_id, description, title, last_update, shared, archived)
values ((select id from tasknote.users where email = 'recent@domain.com'),
        'Archived newest note', 'Archived newest note', current_timestamp + interval '1 day', false, true);

-- Legacy note without last_update must come last
insert into tasknote.notes (user_id, description, title, last_update, shared, archived)
values ((select id from tasknote.users where email = 'recent@domain.com'),
        'Legacy note without timestamp', 'Legacy note without timestamp', null, false, false);

-- Note from another user, even if the newest, must be excluded
insert into tasknote.notes (user_id, description, title, last_update, shared, archived)
values ((select id from tasknote.users where email = 'other-recent@domain.com'),
        'Other user note', 'Other user note', current_timestamp + interval '2 days', false, false);
