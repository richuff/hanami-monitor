import React from 'react'
import {RuiSelect} from '../../../vendor/richuff-ui/react/index.js'
function extractText(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (React.isValidElement(node)) return extractText(node.props?.children);
  return '';
}

function collectSelectItems(children, groupLabel = null) {
  const items = [];
  React.Children.forEach(children, (child) => {
    if (child == null || typeof child === 'boolean') return;
    if (Array.isArray(child)) {
      items.push(...collectSelectItems(child, groupLabel));
      return;
    }
    if (!React.isValidElement(child)) return;

    if (child.type === React.Fragment) {
      items.push(...collectSelectItems(child.props?.children, groupLabel));
      return;
    }

    if (child.type === 'optgroup') {
      const label = child.props?.label || '';
      items.push(...collectSelectItems(child.props?.children, label));
      return;
    }

    if (child.type === 'option') {
      const text = extractText(child.props?.children).trim();
      const rawVal = child.props?.value !== undefined ? child.props.value : text;
      items.push({
        type: 'option',
        group: groupLabel,
        value: rawVal == null ? '' : String(rawVal),
        label: text || String(rawVal ?? ''),
        disabled: Boolean(child.props?.disabled),
      });
    }
  });
  return items;
}


export default function CustomSelect({children,value,defaultValue,disabled,onChange,className}){
 const options=collectSelectItems(children).filter(o=>o.type==='option')
 return <RuiSelect fullWidth options={options} value={String(value??defaultValue??'')} disabled={disabled} className={className}
 onChange={value=>onChange?.({target:{value},currentTarget:{value}})}/>
}
