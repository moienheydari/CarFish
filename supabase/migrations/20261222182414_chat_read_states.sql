create table public.chat_read_states (
  chat_id uuid not null references public.chats(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  last_read_at timestamptz,
  primary key (chat_id, user_id)
);

create index chat_read_states_user_id_idx
  on public.chat_read_states (user_id);

alter table public.chat_read_states enable row level security;
revoke all on table public.chat_read_states from anon, authenticated;
grant select, insert, update on table public.chat_read_states to authenticated;

create policy "Users read their own chat read states"
on public.chat_read_states
for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Users create their own accessible chat read states"
on public.chat_read_states
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.chats chat
    join public.profiles viewer on viewer.id = (select auth.uid())
    where chat.id = chat_read_states.chat_id
      and chat.game_code = viewer.game_code
      and (
        viewer.is_gm
        or chat.chat_type = 'public'
        or exists (
          select 1
          from public.chat_members membership
          where membership.chat_id = chat.id
            and membership.user_id = (select auth.uid())
        )
      )
  )
);

create policy "Users update their own accessible chat read states"
on public.chat_read_states
for update
to authenticated
using (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.chats chat
    join public.profiles viewer on viewer.id = (select auth.uid())
    where chat.id = chat_read_states.chat_id
      and chat.game_code = viewer.game_code
      and (
        viewer.is_gm
        or chat.chat_type = 'public'
        or exists (
          select 1
          from public.chat_members membership
          where membership.chat_id = chat.id
            and membership.user_id = (select auth.uid())
        )
      )
  )
)
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.chats chat
    join public.profiles viewer on viewer.id = (select auth.uid())
    where chat.id = chat_read_states.chat_id
      and chat.game_code = viewer.game_code
      and (
        viewer.is_gm
        or chat.chat_type = 'public'
        or exists (
          select 1
          from public.chat_members membership
          where membership.chat_id = chat.id
            and membership.user_id = (select auth.uid())
        )
      )
  )
);

insert into public.chat_read_states (chat_id, user_id, last_read_at)
select
  chat.id,
  viewer.id,
  case
    when chat.chat_type = 'public' then now()
    when membership.chat_id is not null then membership.last_read_at
    else now()
  end
from public.chats chat
join public.profiles viewer on viewer.game_code = chat.game_code
left join public.chat_members membership
  on membership.chat_id = chat.id
 and membership.user_id = viewer.id
where viewer.is_gm
   or chat.chat_type = 'public'
   or membership.user_id is not null
on conflict (chat_id, user_id) do nothing;

create or replace function public.initialize_public_chat_read_state()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.game_code is not null
     and new.game_code is distinct from old.game_code then
    insert into public.chat_read_states (chat_id, user_id, last_read_at)
    select chat.id, new.id, now()
    from public.chats chat
    where chat.game_code = new.game_code
      and chat.chat_type = 'public'
    on conflict (chat_id, user_id) do nothing;
  end if;

  return new;
end;
$$;

create trigger profiles_initialize_public_chat_read_state
after update of game_code on public.profiles
for each row
execute function public.initialize_public_chat_read_state();

drop function if exists public.mark_chat_read(uuid);
create function public.mark_chat_read(p_chat_id uuid)
returns table(
  previous_read_at timestamptz,
  read_at timestamptz,
  unread_count bigint
)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_previous_read_at timestamptz;
  v_read_at timestamptz := now();
  v_unread_count bigint;
begin
  select case
    when read_state.chat_id is not null then read_state.last_read_at
    when membership.chat_id is not null then membership.last_read_at
    else chat.created_at
  end
  into v_previous_read_at
  from public.chats chat
  join public.profiles viewer on viewer.id = (select auth.uid())
  left join public.chat_members membership
    on membership.chat_id = chat.id
   and membership.user_id = viewer.id
  left join public.chat_read_states read_state
    on read_state.chat_id = chat.id
   and read_state.user_id = viewer.id
  where chat.id = p_chat_id
    and chat.game_code = viewer.game_code
    and (
      viewer.is_gm
      or chat.chat_type = 'public'
      or membership.user_id is not null
    );

  if not found then
    raise exception 'Chat is not accessible.';
  end if;

  select count(*)::bigint
  into v_unread_count
  from public.messages message
  where message.chat_id = p_chat_id
    and message.sender_id <> (select auth.uid())
    and (
      v_previous_read_at is null
      or message.created_at > v_previous_read_at
    )
    and message.created_at <= v_read_at;

  insert into public.chat_read_states (chat_id, user_id, last_read_at)
  values (p_chat_id, (select auth.uid()), v_read_at)
  on conflict (chat_id, user_id)
  do update set last_read_at = excluded.last_read_at;

  return query select v_previous_read_at, v_read_at, v_unread_count;
end;
$$;

drop function if exists public.get_unread_chat_counts(uuid[]);
create function public.get_unread_chat_counts(p_chat_ids uuid[])
returns table(
  chat_id uuid,
  unread_count bigint,
  last_read_at timestamptz
)
language sql
stable
security invoker
set search_path = public
as $$
  with visible_chats as (
    select
      chat.id,
      case
        when read_state.chat_id is not null then read_state.last_read_at
        when membership.chat_id is not null then membership.last_read_at
        else chat.created_at
      end as last_read_at
    from public.chats chat
    join public.profiles viewer on viewer.id = (select auth.uid())
    left join public.chat_members membership
      on membership.chat_id = chat.id
     and membership.user_id = viewer.id
    left join public.chat_read_states read_state
      on read_state.chat_id = chat.id
     and read_state.user_id = viewer.id
    where chat.id = any(p_chat_ids)
      and chat.game_code = viewer.game_code
      and (
        viewer.is_gm
        or chat.chat_type = 'public'
        or membership.user_id is not null
      )
  )
  select
    visible_chat.id,
    count(message.id)::bigint,
    visible_chat.last_read_at
  from visible_chats visible_chat
  left join public.messages message
    on message.chat_id = visible_chat.id
   and message.sender_id <> (select auth.uid())
   and (
     visible_chat.last_read_at is null
     or message.created_at > visible_chat.last_read_at
   )
  group by visible_chat.id, visible_chat.last_read_at;
$$;

revoke execute on function public.mark_chat_read(uuid) from public;
grant execute on function public.mark_chat_read(uuid) to authenticated;
revoke execute on function public.get_unread_chat_counts(uuid[]) from public;
grant execute on function public.get_unread_chat_counts(uuid[]) to authenticated;