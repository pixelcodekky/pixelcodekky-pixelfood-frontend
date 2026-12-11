import { Checkbox } from '@/shared/ui/checkbox';
import { FormControl, FormItem, FormLabel } from '@/shared/ui/form';
import { ControllerRenderProps, FieldValues } from 'react-hook-form';

type Props = {
    cuisine: string;
    field: ControllerRenderProps<FieldValues, 'cuisines'>;
};

export const CuisineCheckbox = ({ cuisine, field }: Props) => {
    return (
        <FormItem className="flex fle-row items-center space-x-1 space-y-0 mt-2">
            <FormControl>
                <Checkbox
                    className="bg-background"
                    checked={field.value.includes(cuisine)}
                    onCheckedChange={(checked) => {
                        if (checked) {
                            field.onChange([...field.value, cuisine]);
                        } else {
                            field.onChange(
                                field.value.filter((value: string) => value !== cuisine),
                            );
                        }
                    }}
                />
            </FormControl>
            <FormLabel className="text-sm font-normal">{cuisine}</FormLabel>
        </FormItem>
    );
};
