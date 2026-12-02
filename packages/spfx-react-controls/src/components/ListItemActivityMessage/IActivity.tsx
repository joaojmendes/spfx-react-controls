import { IAction } from './IAction';
import { IActor } from './IActor';

export interface IActivity {
    id: string;
    action: IAction;
    actor: IActor;
    times: {
        recordedDateTime: string;
    };
}
