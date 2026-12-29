-- جدول بيانات الطلاب
create table public.students (
  id uuid primary key references auth.users on delete cascade,
  name text,
  phone text,
  grade text,
  created_at timestamptz default now()
);

-- حماية: كل طالب يشوف بياناته هو بس
alter table public.students enable row level security;

create policy "student reads own row"
  on public.students for select
  using (auth.uid() = id);

-- أول ما طالب يسجّل، بياناته تتضاف في الجدول لوحدها
create function public.add_student()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.students (id, name, phone, grade)
  values (
    new.id,
    new.raw_user_meta_data ->> 'name',
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'grade'
  );
  return new;
end;
$$;

create trigger on_student_signup
  after insert on auth.users
  for each row execute function public.add_student();