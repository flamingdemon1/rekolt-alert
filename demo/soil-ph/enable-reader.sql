-- Run as the owner of REKOLT_DEMO_PH in a REST-enabled Oracle schema.
-- The reader module has its own privilege and does not alter the writer module.
declare
  roles owa.vc_arr;
  modules owa.vc_arr;
  patterns owa.vc_arr;
begin
  ords.create_role('rekolt_demo_sensor_reader');
  ords.define_module(p_module_name => 'rekolt.demo.ph.read',
    p_base_path => '/rekolt-soil/', p_status => 'PUBLISHED');
  ords.define_template(p_module_name => 'rekolt.demo.ph.read', p_pattern => 'readings');
  ords.define_handler(p_module_name => 'rekolt.demo.ph.read', p_pattern => 'readings',
    p_method => 'GET', p_source_type => ords.source_type_collection_feed,
    p_items_per_page => 20, p_source => q'~
      select event_id as "event_id", ph as "ph", received_at as "received_at"
        from rekolt_demo_ph
       where device = 'plot-1' and source = 'simulated'
       order by received_at desc, event_id desc
       fetch first 20 rows only
    ~');
  roles(1) := 'rekolt_demo_sensor_reader';
  modules(1) := 'rekolt.demo.ph.read';
  ords.define_privilege(p_privilege_name => 'rekolt.demo.ph.read',
    p_roles => roles, p_patterns => patterns, p_modules => modules,
    p_label => 'Read simulated plot history');
  commit;
end;
/
