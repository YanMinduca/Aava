-- Status de membro: entram "adolescente" e "kids"; saem "membro_ativo", "afastado" e "outro".
update public.members set status = 'membro' where status in ('membro_ativo', 'afastado', 'outro');

alter table public.members
  add constraint members_status_check
  check (status in ('visitante', 'membro', 'adolescente', 'kids', 'inativo'));
