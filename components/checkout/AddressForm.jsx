import { useState } from "react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import RadioGroup from "../ui/RadioGroup";
import { toast } from "react-toastify";
import Checkbox from "../ui/Checkbox";

const addressOptions = [
    {
        label: "Home",
        value: "Home",
    },
    {
        label: "Office",
        value: "Office",
    },
    {
        label: "Parents",
        value: "Parents",
    },
    {
        label: "Others",
        value: "Others",
    },
];

function AddressForm({ editAddressData, addAddress = false, onSaved, onCancel }) {
    const { _id: id } = editAddressData; 
    const [formData, setFormData] = useState(!addAddress ? editAddressData : {
        label: "",
        address: "",
        country: "",
        state: "",
        city: "",
        pincode: "",
        landmark: "",
    });
    const [error, setError] = useState({
        label: "",
        address: "",
        country: "",
        state: "",
        city: "",
        pincode: "",
        landmark: "",
    });

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target; 
        setFormData((prev) => ({
            ...prev, 
            [name]: type === "checkbox" ? checked : value,
        }));

        setError((prev) => ({
            ...prev, 
            [name]: ""
        }));
    }

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            let response; 
            if(id){
                response = await fetch(`/api/customer/address/${id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                });
            } else{
                response = await fetch(`/api/customer/address`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                });
            }

            const result = await response.json();

            if (!response.ok) {
                toast.error(result.message);

                if (result.errors?.length) {
                    result.errors.forEach((error) => {
                        const name = error.path[0];

                        setError((prev) => ({
                            ...prev,
                            [name]: error.message
                        }));
                    });
                }

                return;
            }

            if (result.success) {
                toast.success(result.message);
                onSaved(result.data); // parent closes the form and resets add/edit state
            }
        } catch (error) {
            console.log("Save Address Error >> ", error);
            toast.error("Something went wrong. Please try again.");
        }
    }
    
    return (
        <>
            <form onSubmit={handleSubmit}>
                <div>
                    <RadioGroup
                        label="Select Address Type"
                        name="label"
                        value={formData?.label}
                        options={addressOptions}
                        errorMessage={error?.label}
                        onChange={handleChange}
                    />
                </div>
                <div className="my-3">
                    <Checkbox
                        label="Is this a Default Address"
                        description="Set this address as Default Address"
                        name="isDefault"
                        value={formData?.isDefault}
                        onChange={handleChange}
                        errorMessage={error?.isDefault}
                        checked={formData.isDefault === true}
                    />
                </div>

                {/* Address */}
                <Input
                    label="Address"
                    type="text"
                    name="address"
                    placeholder="House no., building, street, area"
                    value={formData.address ?? ""}
                    errorMessage={error?.address}
                    onChange={handleChange}
                />

                {/* City / State */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                        label="Country"
                        type="text"
                        name="country"
                        placeholder="Enter Country"
                        value={formData?.country ?? ""}
                        errorMessage={error?.country}
                        readOnly={!!id}
                        disabled={!!id}
                        onChange={handleChange}
                    />

                    <Input
                        label="State"
                        type="text"
                        name="state"
                        placeholder="Enter state"
                        value={formData?.state ?? ""}
                        errorMessage={error?.state}
                        onChange={handleChange}
                    />

                    <Input
                        label="City"
                        type="text"
                        name="city"
                        placeholder="Enter city"
                        value={formData?.city ?? ""}
                        errorMessage={error?.city}
                        onChange={handleChange}
                    />
                    <Input
                        label="Pincode"
                        type="text"
                        name="pincode"
                        placeholder="Enter pincode"
                        value={formData?.pincode ?? ""}
                        errorMessage={error?.pincode}
                        onChange={handleChange}
                    />
                </div>

                <Input
                    label="Landmark"
                    type="text"
                    name="landmark"
                    placeholder="Optional landmark"
                    value={formData?.landmark ?? ""}
                    errorMessage={error?.landmark}
                    onChange={handleChange}
                />

                <div className="mt-3">
                    <Button
                        type="submit"
                        className="py-3 w-3"
                        label={`${id ? "Update " : "Add "}Address`}
                    />
                    <Button
                        className="py-3 ms-2 w-3"
                        label="Cancel"
                        onClick={onCancel}
                    />
                </div>
            </form>
        </>
    )
}

export default AddressForm;