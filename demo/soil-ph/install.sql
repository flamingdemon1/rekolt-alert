-- Run once in a fresh REST-enabled demo schema (SQL Workshop > SQL Scripts).
create table rekolt_demo_ph (
  event_id varchar2(40) primary key,
  device varchar2(32) not null check (device = 'plot-1'),
  source varchar2(12) not null check (source = 'simulated'),
  raw_adc number not null check (raw_adc between 0 and 4095 and raw_adc = trunc(raw_adc)),
  ph number(4,2) not null check (ph between 0 and 14),
  received_at timestamp with time zone default systimestamp not null
);

declare
  roles owa.vc_arr;
  modules owa.vc_arr;
  patterns owa.vc_arr;
begin
  ords.create_role('rekolt_demo_sensor_writer');
  ords.define_module(p_module_name=>'rekolt.demo.ph', p_base_path=>'/rekolt-demo/', p_status=>'PUBLISHED');
  ords.define_template(p_module_name=>'rekolt.demo.ph', p_pattern=>'reading');
  ords.define_handler(p_module_name=>'rekolt.demo.ph', p_pattern=>'reading', p_method=>'POST',
    p_source_type=>ords.source_type_plsql, p_mimes_allowed=>'application/json', p_source=>q'~
declare
  body clob := :body_text;
  obj json_object_t;
  eid varchar2(40);
  dev varchar2(32);
  src varchar2(12);
  adc number;
  val number;
begin
  begin
    obj := json_object_t.parse(body);
    obj.on_error(1);
    eid := obj.get_string('event_id');
    dev := obj.get_string('device');
    src := obj.get_string('source');
    adc := obj.get_number('raw');
    val := obj.get_number('ph');
    if eid is null or not regexp_like(eid, '^[0-9a-f]{16}-[0-9]{1,10}$')
       or dev is null or dev <> 'plot-1' or src is null or src <> 'simulated'
       or adc is null or adc <> trunc(adc) or adc not between 0 and 4095
       or val is null or val <> round(adc * 14 / 4095, 2) then
      raise value_error;
    end if;
  exception when others then
    :status_code := 400;
    return;
  end;
  insert into rekolt_demo_ph(event_id,device,source,raw_adc,ph) values(eid,dev,src,adc,val);
  :status_code := 201;
exception when dup_val_on_index then
  :status_code := 409;
end;~');
  roles(1) := 'rekolt_demo_sensor_writer';
  modules(1) := 'rekolt.demo.ph';
  ords.define_privilege(p_privilege_name=>'rekolt.demo.ph.write', p_roles=>roles,
    p_patterns=>patterns, p_modules=>modules, p_label=>'Write simulated plot readings');
  commit;
end;
/
