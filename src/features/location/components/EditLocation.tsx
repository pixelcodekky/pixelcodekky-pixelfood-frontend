import { X } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { setIsEdit } from '../editLocationSlice';
import EditLocationMap, { type RenderSavedAddresses } from './EditLocationMap';

type Props = {
    renderSavedAddresses?: RenderSavedAddresses;
};

const EditLocation = ({ renderSavedAddresses }: Props) => {
    const dispatch = useDispatch();

    const handleClose = () => {
        dispatch(setIsEdit());
    };

    return (
        <div className="flex flex-col min-h-[560px] w-full max-w-2xl bg-card border shadow-md rounded-lg p-5">
            <div className="flex flex-row justify-between items-center w-full mb-2">
                <h1 className="font-medium text-xl">Change Location</h1>
                <button
                    onClick={handleClose}
                    type="button"
                    className="rounded-full p-1 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label="Close"
                >
                    <X size={20} strokeWidth={2} />
                </button>
            </div>
            <div className="flex flex-col animate-model-zoom">
                <EditLocationMap
                    customClass="h-[360px] w-full"
                    renderSavedAddresses={renderSavedAddresses}
                />
            </div>
        </div>
    );
};

export default EditLocation;
