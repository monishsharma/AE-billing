import {
    Box,
    Button,
    Chip,
    Modal,
    Tab,
    TextField,
    Typography
} from '@mui/material';
import React, { useState, useEffect, useMemo } from 'react';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import PageLoader from "../page-loader"
import { COMPANY_TYPE } from '../../constants/app-constant';
import PoTable from './poTable';
import { deductPercent, preSelectItems } from './selector';
import RollerFilter from '../roller-filter';
import Swal from 'sweetalert2';

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '90%',
    height: '90%',
    bgcolor: 'background.paper',
    borderRadius: 3,
    outline: 'none',
    display: 'flex',
    flexDirection: 'column'
};

const PoSelection = ({
    open,
    items,
    onSave,
    company,
    orderType,
    customer,
    branch,
    preselectedItems = [],
    selectedPoNumbers = [],
    purchaseOrder,
    toggleModal,
    invoiceId,
    originalItems = [],
    getPoListConnect,
    getInvoiceListConnect
}) => {
    const { data = [] } = purchaseOrder || {};
    const isCompanyAshok = company === COMPANY_TYPE.ASHOK;
    const [selectedPo, setSelectedPo] = useState(0);
    const [isFetching, setIsFetching] = useState(false);
    const [selectedItems, setSelectedItems] = useState({});
    const [search, setSearch] = useState("");
    const [filteredData, setFilteredData] = useState([]);
    const [filters, setFilters] = useState({
        company,
        poStatus: "PENDING",
        ...(orderType && {
                poType: orderType.toUpperCase()
        }),
        ...(customer && !isCompanyAshok && {
            vendorId: customer
        }),
        ...(branch && {
            branchId: branch
        })
    })

    useEffect(() => {
    setFilteredData(data);
    }, [data]);


    useEffect(() => {
      if (items.length && filteredData.length && search === "") {
        setSelectedItems(preSelectItems({items, poData: filteredData}))
      }
    }, [items.length, filteredData.length])



    // useEffect(() => {
    //     setIsFetching(true)
    //     getPoListConnect(filters)
    //     .then((_) => setIsFetching(false))
    //     .catch((_) => setIsFetching(false))
    // }, [filters]);

    // useEffect(() => {
    //     if (!open || !data.length) return;
    //     setSelectedItems(
    //         mapPreselectedItems(data, preselectedItems, originalItems, selectedPoNumbers)
    //     );
    // }, [open, data, preselectedItems, originalItems, selectedPoNumbers]);

     const handleChange = (_, newValue) => {
        setSelectedPo(newValue);
    };


    const handleSelectItem = (item) => {
        // if (company === COMPANY_TYPE.ASHOK) {
        //     // if selecteditems po number is different to item po number show error also if there is one po alreayd selected and the new item po number is different show error
        //     const differentPO = Object.values(selectedItems).some(
        //         selectedItem => selectedItem.poNumber !== item?.poNumber
        //     );
        //     if (differentPO || (selectedPoNumbers && selectedPoNumbers[0] && item?.poNumber != selectedPoNumbers[0])) {
        //         Swal.fire({
        //             title: "PO Mismatch",
        //             html: `
        //                 <p>Cannot select item from different PO</p>
        //                 <p>PO Already Selected: <strong>${Object.values(selectedItems)[0]?.poNumber}</strong></p>
        //                 <p>Attempted PO: <strong>${item?.poNumber}</strong></p>
        //                 <span><strong>Please Create Another Invoice For Different PO</strong></span>
        //             `,
        //             icon: "error",
        //             customClass: {
        //                 popup: 'swal-popup-front',
        //             },
        //         });
        //         return;
        //     }
        // }
        const key = item.itemId;

        setSelectedItems(prev => {
            const updated = { ...prev };

            if (updated[key]) {
            delete updated[key];
            } else {
            const existingQty = items.find(i => i.itemId === key)?.qty;

            updated[key] = {
                ...item,
                poNumber: item.poNumber,
                dispatchQty: existingQty || item.pendingQty || 0,
                bdsRate: deductPercent(item.rate)
            };
            }

            return updated;
        });
    };

    const handleQtyChange = ({ key, value }) => {
        setSelectedItems(prev => {
            const updated = { ...prev };

            if (!updated[key]) return prev;

            updated[key] = {
                ...updated[key],
                dispatchQty: value,
            };

            return updated;
        });
    };

    const searchHandler = ({target: {value}}) => {
        setSearch(value);
        if (!value) {
            setFilteredData(data)
            return;
        };
        const lower = value.toLowerCase();
        const filtered = data.map(po => {
            // match PO number
            const isPoMatch = po.poNumber?.toLowerCase().includes(lower);

            // match items
            const matchedItems = po.items?.filter(item =>
                item.workOrder?.toLowerCase().includes(lower)
            );

            // if PO matches → keep all items
            if (isPoMatch) {
                return po;
            }

            // if items match → return PO with filtered items
            if (matchedItems.length > 0) {
                return {
                ...po,
                items: matchedItems
                };
            }

            return null;
        }).filter(Boolean);

        setFilteredData(filtered);
    }

    const onChangeRollerSizeFilter = (selectedSize) => {
        const { target: { value } } = selectedSize;
        let updatedFilters = { ...filters };
        updatedFilters.size = value;
        setFilters(updatedFilters);
    };

    const onClear = () => {
        let updatedFilters = { ...filters };
        delete updatedFilters.size;
        setFilters(updatedFilters)
    }

    const getSelectedCountByPo = (poIndex) => {
        const poNumber = filteredData[poIndex]?.poNumber;

        return Object.values(selectedItems).filter(
            item => item.poNumber === poNumber
        ).length;
    };

    const totalSelected = useMemo(
        () => Object.keys(selectedItems).length,
        [selectedItems]
    );

    const totalDispatchQty = useMemo(
        () =>
            Object.values(selectedItems).reduce(
                (sum, item) => sum + Number(item.dispatchQty || 0),
                0
            ),
        [selectedItems]
    );

    const hasValidSelection = useMemo(
        () => Object.values(selectedItems).some(item => Number(item.dispatchQty) > 0),
        [selectedItems]
    );

    const handleSave = () => {
        const finalItems = Object.values(selectedItems).filter(
            item => item.dispatchQty > 0
        ).sort((a, b) => a.itemNo - b.itemNo);
        onSave(finalItems);
        toggleModal();
    };

    return (
        <Modal open={open} onClose={toggleModal}>
                <Box sx={style}>
                        {/* HEADER */}
                    <Box
                        px={3}
                        pt={2}
                        pb={1}
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                    >
                        <Typography variant="h5">Select Po
                            <br />
                            <Typography mt={2} variant="body2" color="error">
                            Notice: For Company Ashok Only One PO is Allowed Per Invoice
                        </Typography>
                        </Typography>

                        <CloseOutlinedIcon
                            onClick={toggleModal}
                            sx={{ cursor: 'pointer' }}
                        />
                    </Box>
                    <Box m={2} display={"flex"} gap={2}>
                        <TextField
                            size="small"
                            value={search}
                            onChange={searchHandler}
                            placeholder="Search by PO number or work order"
                        />
                        {
                            orderType ===  "ROLLER" &&
                            <Box >
                                <RollerFilter
                                        onClear={onClear}
                                        value={filters?.size || ""}
                                        onChange={onChangeRollerSizeFilter}
                                    />

                            </Box>
                        }
                    </Box>

                    {
                        isFetching ? <PageLoader />
                        :
                        <TabContext value={selectedPo}>

                        {/* MAIN FLEX AREA */}
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                flex: 1,
                                minHeight: 0
                            }}
                        >

                            {/* TABS */}
                            <Box px={1}>
                                <TabList
                                    textColor="black"
                                    onChange={handleChange}
                                    variant="scrollable"
                                    scrollButtons="auto"
                                    sx={{
                                        "& .MuiTabs-indicator": {
                                        backgroundColor: "#000",
                                        },
                                    }}
                                >
                                    {filteredData.map((item, index) => (
                                        <Tab
                                            key={index}
                                            value={index}
                                            label={
                                                <Box display="flex" gap={1} alignItems="center">
                                                    <span>{item.poNumber}</span>

                                                    {getSelectedCountByPo(index) > 0 && (
                                                    <Chip
                                                        label={getSelectedCountByPo(index)}
                                                        size="small"
                                                        sx={{
                                                            color: "#fff",
                                                            background: "#000"
                                                        }}
                                                    />
                                                )}
                                                </Box>
                                            }
                                        />
                                    ))}
                                </TabList>
                            </Box>

                            {/* SCROLLABLE TABLE AREA */}
                            <TabPanel
                                value={selectedPo}
                                sx={{
                                    flex: 1,
                                    overflow: 'auto',
                                    minHeight: 0,
                                    px: 3,
                                    pb: 2,
                                    pt: 0
                                }}
                            >
                                <PoTable
                                    data={filteredData}
                                    isCompanyAshok={isCompanyAshok}
                                    selectedPo={selectedPo}
                                    items={items}
                                    selectedItems={selectedItems}
                                    handleSelectItem={handleSelectItem}
                                    handleQtyChange={handleQtyChange}
                                    invoiceId={invoiceId}
                                    getInvoiceListConnect={getInvoiceListConnect}
                                />
                            </TabPanel>

                        </Box>
                    </TabContext>
                    }
                    <Box
                        px={3}
                        py={2}
                        display="flex"
                        flexDirection={{
                            xs: "column",
                            sm: "row"
                        }}
                        gap={1}
                        justifyContent="space-between"
                        alignItems="center"
                        borderTop="1px solid #eee"
                    >
                        <Typography>
                            Selected: {totalSelected} | Total Dispatch Qty: {totalDispatchQty}
                        </Typography>

                        <Box display="flex" gap={2} sx={{width: {xs: "100%", sm: "auto" }}}>
                            <Button variant="outlined" fullWidth onClick={toggleModal} className='outlinedCustomBtn'>
                                Cancel
                            </Button>

                            <Button
                                className='customBtn'
                                fullWidth
                                variant="contained"
                                onClick={handleSave}
                                disabled={!hasValidSelection}
                            >
                                Save
                            </Button>
                        </Box>
                    </Box>
                </Box>
        </Modal>
    );
};

export default PoSelection;
