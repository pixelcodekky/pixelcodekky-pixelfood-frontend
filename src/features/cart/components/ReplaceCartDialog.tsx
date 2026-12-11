import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

type Props = {
    open: boolean;
    /** Empty the current cart and stay on this restaurant. */
    onConfirm: () => void;
    /** Keep the current cart (the page navigates back). */
    onCancel: () => void;
};

/** Shown when the cart holds items from another restaurant. */
const ReplaceCartDialog = ({ open, onConfirm, onCancel }: Props) => (
    <Dialog open={open} onOpenChange={() => {}}>
        <DialogContent className="max-w-sm" onInteractOutside={(e) => e.preventDefault()}>
            <DialogHeader>
                <DialogTitle>Start a new order?</DialogTitle>
                <DialogDescription>
                    Your current cart items from a previous restaurant will be removed. Do you want
                    to continue?
                </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex-row justify-end gap-2 sm:gap-2">
                <Button variant="outline" onClick={onCancel}>
                    Cancel
                </Button>
                <Button className="bg-green-700 hover:bg-green-600" onClick={onConfirm}>
                    OK
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);

export default ReplaceCartDialog;
