import {useDashboardScope} from '../context/DashboardContext'
export function useReactiveSnapshot<T>(read:()=>T):T{
 useDashboardScope()
 return read()
}
