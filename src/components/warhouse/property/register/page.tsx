import React, {useContext, useEffect} from 'react';
import {Alert, Divider, Flex, Select, Space, Tabs} from 'antd';
import {Context} from "../../../../context";
import SafetyEquipment from "./form/safety-equipment";
import AirportEquipment from "./form/airport-equipment";
import Vehicle from "./form/vehicle";
import ElectronicFurniture from "./form/electronic-furniture";
import OfficeFurniture from "./form/office-furniture";
import FacilityFurniture from "./form/facility-furniture";
import AirportFurniture from "./form/airport-furniture";
import DigitalFurniture from "./form/digital-furniture";
import NoneIndustrial from "./form/none_industrial";
import SupportItem from "./form/support-items";
import Benefit from "./form/benefit";
import Industrial from "./form/industrial";
import {NO_REPAIR_TEMPLATES, usePropertyTypes} from "../propertyTypes";
import ManagePropertyTypes from "./ManagePropertyTypes";

/** Which form each template (built-in type) uses. A custom type uses the form of its template. */
const FORMS: Record<string, React.ComponentType> = {
  'تجهیزات ایمنی': SafetyEquipment,
  'تجهیزات فرودگاهی': AirportEquipment,
  'خودرو اداری': Vehicle,
  'خودرو فرودگاهی': Vehicle,
  'هواپیما': Vehicle,
  'اثاثه الکترونیکی': ElectronicFurniture,
  'اثاثه اداری': OfficeFurniture,
  'اثاثه تاسیساتی': FacilityFurniture,
  'اثاثه فرودگاهی': AirportFurniture,
  'اثاثه دیجیتالی': DigitalFurniture,
  'ابزار آلات غیر صنعتی': NoneIndustrial,
  'ابزار آلات صنعتی': Industrial,
  'اقلام پشتیبانی': SupportItem,
  'امتیازات': Benefit,
}

const RepairRegister: React.FC = () => {
  const context = useContext(Context)
  const {groups, templateOf} = usePropertyTypes()
  const inRepairTab = context.propertyTab === 'تعمیرات'

  const isDisabled = (template: string) => inRepairTab && NO_REPAIR_TEMPLATES.includes(template)

  const options = groups.map(group => ({
      label: group.label,
      options: group.children.map(child => ({value: child.key, label: child.key, disabled: isDisabled(child.template)})),
  }));
  const icons: Record<string, React.ReactNode> = Object.fromEntries(
      groups.flatMap(group => group.children.map(child => [child.key, child.icon]))
  );

  // Switching to the repair tab disables some forms; if one of them is open, clear it rather than
  // leaving a form on screen that the dropdown says is unavailable.
  useEffect(() => {
      const open = groups.flatMap(group => group.children).find(child => child.key === context.currentPropertyForm)
      if (open && isDisabled(open.template)) context.setCurrentPropertyForm('')
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context.propertyTab])

  const Form = FORMS[templateOf(context.currentPropertyForm)]

  return (
        <>
            <div className='mb-5 flex flex-col gap-1'>
                <label htmlFor='property-form-select' className='text-[13px]' style={{color: 'var(--text-muted)'}}>
                    نوع اموال
                </label>
                <div className='flex max-w-[560px] items-center gap-2'>
                    <Select
                        id='property-form-select'
                        className='min-w-0 flex-1'
                        size='large'
                        showSearch
                        placeholder='نوع اموال را انتخاب کنید'
                        optionFilterProp='label'
                        notFoundContent='موردی یافت نشد'
                        listHeight={440}
                        value={context.currentPropertyForm || undefined}
                        onChange={(value: string) => context.setCurrentPropertyForm(value)}
                        options={options}
                        optionRender={option => (
                            <Space size={8}>
                                <span style={{color: 'var(--text-muted)', display: 'inline-flex'}}>{icons[option.value as string]}</span>
                                {option.label}
                            </Space>
                        )}
                    />
                    <ManagePropertyTypes onCreated={name => context.setCurrentPropertyForm(name)}/>
                </div>
            </div>
            {Form ? <Form/> : null}
            <>
                {context.propertyCapsule.length !==0 ?
                     <Alert
                      message="آیتم های در حال انتظار ثبت نهایی"
                      description={
                      <Flex gap="middle" vertical>
                        {context.propertyCapsule.map((data:any, index) => (
                            <div key={index}>
                                <Space>
                                <p> آیتم : {index + 1}</p>
                                <p> کد اموال : {context.propertyTab === 'تعمیرات' ? data.property : data.code }</p>
                                {context.propertyTab === 'تعمیرات' ? <p>شرح تعمیر : {data.description}</p> : null }
                                {context.propertyTab === 'تعمیرات' ? <p>شناسه فاکتور : {data.document_code}</p> : null }
                                {context.propertyTab === 'تعمیرات' ? null :  <p> نام اموال : {data.name}</p> }
                                </Space>
                                <Divider />
                            </div>
                        ))}
                      </Flex>
                 } type="success"/>
                : null}



            </>
        </>
  );
};




export default function RegisterProperty() {
    const context = useContext(Context)

    const onChange = (key: string) => {
          context.setPropertyTab(key);
        };

    const items = [
        {
            label: `ثبت اولیه / خرید`,
            key: 'ثبت اولیه / خرید',
            children: <RepairRegister/>,
        }, {
            label: `تعمیرات`,
            key: 'تعمیرات',
            children: <RepairRegister/>,
        }
    ];
    return (
        <Tabs
            defaultActiveKey="1"
            centered
            type="card"
            items={items}
            onChange={onChange}
        />
    )
}

