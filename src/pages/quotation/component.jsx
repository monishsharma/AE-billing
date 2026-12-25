import React, { useMemo, useState, useCallback } from 'react';
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import AddIcon from "@mui/icons-material/Add";
import { useNavigate, useParams } from "react-router-dom";
import CompanyTabs from '../../components/company-tabs';
import { DataGrid } from '@mui/x-data-grid';
import { getColumns } from './selector';
import { toast, Bounce } from "react-toastify";
import Swal from 'sweetalert2';
import { getNextInvoiceNo } from '../../helpers/get-invoice-no';
import SelectVendor from '../../components/select-vendor';
import { COMPANY_TYPE, FILTER_OPTION } from '../../constants/app-constant';
import { ButtonGroup } from '@mui/material';
import PoTypeFilter from '../../components/potype-filter';
import HeroSection from '../../components/hero-section';
import PaginationToolbar from '../../shared/components/pagination';
import PdfDownloadDialog from '../../shared/components/InvoiceDownloadDialog';
import { downloadFile } from '../../helpers/file-downloader';

const Quotation = ({
    config,
    getConfigConnect,
    getQuotationConnect,
    saveQuotationConnect,
    resetReducerConnect,
    getQuotationPdfConnect
}) => {

    const { vendorsList } = config || {};
    const Navigate = useNavigate();
    const { company } = useParams();
    const [downloadInvoice, setDownloadInvoice] = useState(null);
    const [quotationList, setQuotationList] = useState([])
    const [isLoading, setIsLoading] = useState(true);
    const [poType, setPoType] = useState(FILTER_OPTION[0])
    const [filters, setFilters] = useState({
        company
    });
    const [paginationModel, setPaginationModel] = useState({
        page: 0,
        pageSize: 10,
    });
    const showToast = React.useCallback(({ type, text, ...rest }) =>
        toast[type](text, {
            position: "bottom-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "colored",
            transition: Bounce,
            ...rest,
        }), []);

    React.useEffect(() => {
        setIsLoading(true);
        setQuotationList([])
        getQuotationConnect(filters)
            .then((res) => {
                setQuotationList(res.data);
                setIsLoading(false);
            })
            .catch((err) => {
                console.log(err)
                setIsLoading(false);
            })
    }, [filters])

    const handleChange = (event, newValue) => {
        setFilters({
            ...filters,
            company: newValue
        })
        Navigate(`/quotation/${newValue}`);
        // setValue(newValue);
    };

    const onClick = () => {
        resetReducerConnect();
        Navigate("/new/quotation");
    };

    const onPoTypeFilterClick = (selectedFilter) => {
        setPoType(selectedFilter);
        setFilters(prev => {
            const updated = { ...prev };

            if (selectedFilter.id === 1) {
                delete updated.poType;
            } else {
                updated.poType = selectedFilter.label;
            }

            return updated;
        });
    };

    const handleRowClick = ({ row }) => {
        resetReducerConnect();
        Navigate(`/edit/quotation/${row._id}`);
    }

    const downloadQuotation = (e, row) => {
        setDownloadInvoice(row);
    };

    const makeQuotationCopy = (e, row) => {
        Swal.fire({
            title: "Are you sure?",
            text: "Do you want to create a copy of this quotation?",
            icon: "question",
            showCancelButton: true,
        }).then((result) => {

            if (result.isConfirmed) {
                setIsLoading(true);
                // Call API to copy quotation
                getConfigConnect()
                    .then(async (res) => {
                        const { config: { quotation } = {} } = res;
                        const payload = { ...row }
                        delete payload._id;
                        const nextQuotationeNo = getNextInvoiceNo(quotation[company], "nextQuotationNo");
                        payload.quotationDetail.quotationNo = nextQuotationeNo;
                        payload.quotationDetail.quotationDate = new Date().toISOString().split('T')[0];
                        payload.quotationDate = new Date();
                        await saveQuotationConnect(payload);
                        fetchQuotationList();
                        setIsLoading(false);
                    })
                    .catch(() => {
                        setIsLoading(false);
                    })
                // On success:
                showToast({
                    type: "success",
                    text: "Quotation copied successfully!",
                });
                // Optionally, refresh the quotation list or navigate to the new quotation
            }
        });
    }

    const selectVendorCallback = (event, selectedVendor) => {
        setFilters(prev => {
            const updated = { ...prev };
            if (!selectedVendor) {
                delete updated.vendorId;
            } else {
                updated.vendorId = selectedVendor.id;
            }

            return updated;
        })
    }

    const columns = useMemo(() => getColumns({ company, handleDownload: downloadQuotation, makeQuotationCopy, vendorsList }), [company, downloadQuotation, vendorsList]);


    const renderContent = () => {
        return (
            <Box sx={{ width: "100%", overflow: "hidden" }}>
                <DataGrid
                    rows={isLoading ? [] : quotationList}
                    getRowId={(row) => row._id}
                    hideFooter
                    columns={columns}
                    disableColumnMenu={true}
                    onRowClick={handleRowClick}
                    loading={isLoading}
                    disableRowSelectionOnClick
                    disableColumnResize
                    slots={{
                        toolbar: PaginationToolbar,

                    }}
                    sx={{
                        minHeight: 500,
                        '& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-cell:focus-within': {
                            outline: 'none !important',
                        },
                        cursor: 'pointer',
                    }}
                    slotProps={{
                        loadingOverlay: {
                            variant: 'skeleton',
                            noRowsVariant: 'skeleton',
                        },
                        toolbar: {
                            loading: isLoading,
                        },
                    }}
                    initialState={
                        {
                            pagination: {
                                paginationModel,
                            },
                        }
                    }
                    showToolbar
                />
            </Box>
        )
    }

    return (
        <div>
            <PdfDownloadDialog
                open={Boolean(downloadInvoice)}
                onClose={() => setDownloadInvoice(null)}
                title="Download Quotation"
                documentNo={downloadInvoice?.quotationDetail?.quotationNo}
                onDownload={(value, config) =>
                    getQuotationPdfConnect(
                        {
                            id: downloadInvoice._id,
                        },
                        config
                    )
                }
                onSaveFile={downloadFile}
            />
            <HeroSection
                pageTitle="Quotation"
                btnText="New Quotation"
                startIcon={<AddIcon />}
                style={{
                    display: "flex",
                    flexDirection: {
                        xs: "column",
                        sm: "column",
                        md: "row"
                    },
                    width: {
                        xs: "100%",
                        sm: "100%"
                    },
                    justifyContent: "space-between",
                    alignItems: "center",
                    mt: 2
                }}
                onClick={onClick}
            >
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: {
                            xs: "column-reverse",
                            sm: "row",
                        },
                        width: {
                            xs: "100%",
                            sm: "100%",
                            md: "auto",
                        },
                        pt: {
                            xs: 1,
                            sm: 0
                        }
                    }}
                >
                    {
                        company === COMPANY_TYPE.ASHOK &&
                        <Box className="w-100" sx={{
                            m: {
                                xs: 0,
                                sm: 1,
                                md: 1
                            }
                        }} >
                            <PoTypeFilter
                                options={FILTER_OPTION}
                                selected={poType}
                                isLoading={isLoading}
                                onChange={onPoTypeFilterClick}
                            />
                        </Box>
                    }
                    {
                        company === COMPANY_TYPE.PADMA &&
                        <Box className="m-1 w-100" >
                            <SelectVendor
                                size={"small"}
                                width={250}
                                callback={(event, selectedVendor) => selectVendorCallback(event, selectedVendor)}
                            />
                        </Box>
                    }
                </Box>
            </HeroSection>

            <div className="mt-2">
                <CompanyTabs
                    value={company}
                    onChange={handleChange}
                    renderContent={renderContent}
                />
            </div>
        </div>
    )
}

export default Quotation